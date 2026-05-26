// frontend/src/app/admin/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';
import Link from 'next/link';

// 実績データの型定義
interface Achievement {
  id: number;
  title: string;
  description: string;
  imageUrl: string | null;
  techStack: string;
  url: string | null;
}

export default function AdminPage() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 実績一覧をバックエンドから取得する関数
  // const fetchAchievements = async () => {
  //   try {
  //     const res = await fetch('http://localhost:4000/api/achievements');
  //     if (!res.ok) throw new Error('データの取得に失敗しました');
  //     const data = await res.json();
  //     setAchievements(data);
  //   } catch (err: unknown) {
  //     if (err instanceof Error) setError(err.message);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

// 💡 useEffectの中で安全にデータを取得するように変更
  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch('http://localhost:4000/api/achievements');
        if (!res.ok) throw new Error('データの取得に失敗しました');
        const data = await res.json();
        setAchievements(data);
      } catch (err: unknown) {
        if (err instanceof Error) setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []); // 👈 初回レンダリング時のみ実行

  // 🗑️ 実績を削除する関数
  const handleDelete = async (id: number) => {
    if (!confirm('本当にこの実績を削除しますか？')) return;

    try {
      // 🔥 超重要: ログイン中のユーザーから最新のIDトークン（身分証明書）を取得
      const token = await auth.currentUser?.getIdToken();
      if (!token) {
        alert('認証トークンが取得できませんでした。再ログインしてください。');
        return;
      }

      // バックエンドの削除APIを叩く（ヘッダーにトークンを添付）
      const res = await fetch(`http://localhost:4000/api/admin/achievements/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`, // 👈 ここでバックエンドに証明書を送る！
        },
      });

      if (!res.ok) throw new Error('削除に失敗しました');

      // 削除が成功したら、画面の一覧から消す
      setAchievements(achievements.filter((item) => item.id !== id));
      alert('実績を削除しました');
    } catch (err: unknown) {
      if (err instanceof Error) alert(err.message);
    }
  };

  if (loading) return <p className="text-center text-gray-500">読み込み中...</p>;

  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800">実績（ポートフォリオ）管理</h2>
        {/* 新規作成画面（後で作ります）へのリンク */}
        <Link
          href="/admin/achievements/new"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          新規実績を追加
        </Link>
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {achievements.length === 0 ? (
        <p className="text-gray-500 text-center py-8">登録されている実績がありません。</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">画像</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">タイトル</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">技術スタック</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {achievements.map((item) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap px-6 py-4">
                    {item.imageUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={item.imageUrl} alt={item.title} className="h-12 w-20 object-cover rounded" />
                    ) : (
                      <div className="h-12 w-20 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-400">No Image</div>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-900">{item.title}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{item.techStack}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-red-600 hover:text-red-900 ml-4"
                    >
                      削除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}