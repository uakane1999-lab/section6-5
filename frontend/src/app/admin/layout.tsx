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
        // middleware の確認用セッションCookieをセット
        document.cookie = 'admin_session=1; path=/; SameSite=Strict';
      } else {
        setAuthed(false);
        // セッションCookieを削除
        document.cookie = 'admin_session=; path=/; max-age=0';
        if (pathname !== '/admin/login') {
          router.replace('/admin/login');
        }
      }
      setLoading(false);
    });
    return unsub;
  }, [pathname, router]);

  // ログインページは常にそのまま表示
  if (pathname === '/admin/login') return <>{children}</>;

  // Firebase の認証確認中はローディング表示（404にしない）
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-6 h-6 border border-[#c9a84c] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // 未認証かつリダイレクト待ち中も空白表示（404にしない）
  if (!authed) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-6 h-6 border border-[#c9a84c] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const handleLogout = async () => {
    await signOut(auth);
    // セッションCookieを削除してからリダイレクト
    document.cookie = 'admin_session=; path=/; max-age=0';
    router.replace('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#f7f5f3] flex">
      {/* サイドバー */}
      <aside className="w-56 shrink-0 bg-[#ff6a30]/80 border-r border-[#1a1a1a] flex flex-col">
        <div className="px-6 py-6 border-b border-[#1a1a1a]">
          <Link
            href="/"
            className="font-display text-sm tracking-[0.2em] text-white uppercase"
          >
            Portfolio
          </Link>
          <p className="label-sm text-[#3a3a3a] mt-1">Admin Panel</p>
        </div>

        <nav className="flex-1 py-6 space-y-1 px-3">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 text-xs tracking-wider transition-all duration-200
                      ${
                        active
                          ? 'text-white bg-[#c9a84c]/5 border-l border-white'
                          : 'text-white hover:text-[#e8e0d0] border-l border-transparent'
                      }`}
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-6 py-5 border-t border-[#1a1a1a]">
          <p className="text-xs text-[#3a3a3a] truncate mb-3">{email}</p>
          <button
            onClick={handleLogout}
            className="label-sm text-[#6b6460] hover:text-[#e8e0d0] transition-colors"
          >
            Logout →
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
