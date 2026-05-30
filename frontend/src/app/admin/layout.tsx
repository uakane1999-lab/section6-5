// frontend/src/app/admin/layout.tsx
'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: '◈' },
  { href: '/admin/profile', label: 'Profile', icon: '○' },
  { href: '/admin/achievements', label: 'Works', icon: '◻' },
  { href: '/admin/skills', label: 'Skills', icon: '◇' },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [email, setEmail] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setAuthed(true);
        setEmail(user.email || '');
        document.cookie = 'admin_session=1; path=/; SameSite=Strict';
      } else {
        setAuthed(false);
        document.cookie = 'admin_session=; path=/; max-age=0';
        if (pathname !== '/admin/login') {
          router.replace('/admin/login');
        }
      }
      setLoading(false);
    });
    return unsub;
  }, [pathname, router]);

  if (pathname === '/admin/login') return <>{children}</>;

  if (loading || !authed) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-6 h-6 border border-[#c9a84c] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const handleLogout = async () => {
    await signOut(auth);
    document.cookie = 'admin_session=; path=/; max-age=0';
    router.replace('/admin/login');
  };

  return (
    // ★ flex-col（スマホは縦並び）から md:flex-row（PCは横並び）へ
    <div className="min-h-screen bg-[#f7f5f3] flex flex-col md:flex-row">
      {/* 🧭 メニューバー（サイドバー）
          スマホ：上部に固定の横長バー（w-full）
          PC (md以上)：左側に固定のサイドバー（md:w-56 md:h-screen md:sticky）
      */}
      <aside className="w-full md:w-56 shrink-0 bg-[#ff6a30]/80 border-b md:border-b-0 md:border-r border-[#1a1a1a] flex flex-col md:h-screen md:sticky md:top-0">
        {/* タイトルエリア（スマホではコンパクトに、PCではこれまで通り） */}
        <div className="px-4 py-3 md:px-6 md:py-6 border-b border-[#1a1a1a] flex justify-between items-center md:block">
          <div>
            <Link
              href="/"
              className="font-display text-xs md:text-sm tracking-[0.2em] text-white uppercase"
            >
              Portfolio
            </Link>
            <p className="text-[10px] md:label-sm text-[#3a3a3a] md:mt-1">
              Admin Panel
            </p>
          </div>

          {/* スマホ用ログアウトボタン（ヘッダー右端に配置） */}
          <button
            onClick={handleLogout}
            className="md:hidden text-xs text-white bg-black/10 px-2 py-1 border border-white/20 hover:bg-black/20 transition-colors"
          >
            Logout
          </button>
        </div>

        {/* ナビゲーションリンク
            スマホ：アイコンと文字を横並びにスクロールできるように
            PC：縦並び
        */}
        <nav className="flex md:flex-col flex-1 p-2 md:p-3 md:space-y-1 overflow-x-auto md:overflow-x-visible">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 md:gap-3 px-3 py-2 md:py-2.5 text-xs tracking-wider transition-all duration-200 whitespace-nowrap
                  ${
                    active
                      ? 'text-white bg-black/10 md:bg-[#c9a84c]/5 border-b-2 md:border-b-0 md:border-l-2 border-white'
                      : 'text-white/80 hover:text-white border-b-2 md:border-b-0 md:border-l-2 border-transparent'
                  }`}
              >
                <span className="text-sm md:text-base">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* フッターエリア（PCの時だけ左下に出す） */}
        <div className="hidden md:block px-6 py-5 border-t border-[#1a1a1a]">
          <p className="text-xs text-[#3a3a3a] truncate mb-3">{email}</p>
          <button
            onClick={handleLogout}
            className="label-sm text-[#3a3a3a] hover:text-white transition-colors"
          >
            Logout →
          </button>
        </div>
      </aside>

      {/* メインコンテンツエリア
        スマホのときはヘッダーの分だけ下に下がるように調整
      */}
      <main className="flex-1 overflow-auto p-2 sm:p-4 md:p-0">{children}</main>
    </div>
  );
}
