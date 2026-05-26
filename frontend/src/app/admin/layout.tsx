// frontend/src/app/admin/layout.tsx
'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
// import { NotFoundError } from 'next/dist/shared/lib/utils'; // Next.jsの標準404を呼ぶため

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Firebaseで現在のログイン状態を監視
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 読み込み中は簡易的なローディングを表示
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">認証状態を確認中...</p>
      </div>
    );
  }

  // 🔥 未ログインの場合は、画面を表示せずにNext.jsの404エラー画面を強制的に出す
  if (!isAuthenticated) {
    // 存在しないページにアクセスした時と同じ挙動（404）にする
    throw new Error('NEXT_NOT_FOUND'); 
  }

  // ログアウト処理
  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* 簡易的な管理画面ヘッダー */}
      <header className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-lg font-bold text-gray-900">ポートフォリオ管理画面</h1>
          <button
            onClick={handleLogout}
            className="rounded bg-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-300"
          >
            ログアウト
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}