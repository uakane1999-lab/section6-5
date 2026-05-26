// frontend/src/app/admin/achievements/new/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import Link from 'next/link';

export default function NewAchievementPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false); // 💡 画像アップロード中用のステート
  const [error, setError] = useState('');

  // フォームの入力値を管理するステート
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    techStack: '',
    url: '',
    imageUrl: '', // 📸 ここにバックエンドから返ってきた画像のURLが入ります
  });

  // 入力値が変更された時の処理
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 📸 🔥新規追記：画像が選択されたら自動でバックエンドにアップロードする関数
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');

    // マルチパートデータ（FormData）を作成してファイルを乗せる
    const data = new FormData();
    data.append('image', file);

    try {
      // Firebaseから最新のIDトークンを取得
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('認証トークンが取得できませんでした。');

// 💡 1箇所目の修正：URLを環境変数にし、末尾を「/api/admin/upload」にする
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
      const res = await fetch(`${baseUrl}/api/admin/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: data,
      });

      if (!res.ok) throw new Error('画像のアップロードに失敗しました。');

      const result = await res.json();
      // バックエンドから返ってきたURLをステートに保存
      setFormData((prev) => ({ ...prev, imageUrl: result.imageUrl }));
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  // フォーム送信（登録）時の処理
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('認証トークンが取得できませんでした。');

// 💡 2箇所目の修正：URLを環境変数にし、末尾を「/api/admin/achievements」にする
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
      const res = await fetch(`${baseUrl}/api/admin/achievements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          techStack: formData.techStack,
          url: formData.url || null,
          imageUrl: formData.imageUrl || null,
        }),
      });

      if (!res.ok) throw new Error('実績の登録に失敗しました。');

      alert('実績を登録しました！');
      router.push('/admin');
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-lg bg-white p-6 shadow">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800">新規実績の追加</h2>
        <Link href="/admin" className="text-sm font-medium text-gray-600 hover:text-gray-900">
          ← 一覧に戻る
        </Link>
      </div>

      {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 📸 🔥新規追記：画像アップロードフィールド */}
        <div>
          <label className="block text-sm font-medium text-gray-700">アイキャッチ画像 (任意)</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 file:hover:bg-indigo-100"
          />
          {uploading && <p className="mt-1 text-xs text-indigo-600 animate-pulse">画像をアップロード中...</p>}
          
          {/* 画像アップロードが完了したらプレビューを表示 */}
          {formData.imageUrl && (
            <div className="mt-3">
              <p className="text-xs text-gray-500 mb-1">アップロード済みプレビュー:</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={formData.imageUrl} alt="Preview" className="h-32 w-48 object-cover rounded border" />
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">実績タイトル *</label>
          <input
            type="text"
            name="title"
            required
            value={formData.title}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-gray-900"
            placeholder="例: ポートフォリオサイト"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">説明文 *</label>
          <textarea
            name="description"
            required
            rows={4}
            value={formData.description}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-gray-900"
            placeholder="実績の詳細な説明"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">技術スタック *</label>
          <input
            type="text"
            name="techStack"
            required
            value={formData.techStack}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-gray-900"
            placeholder="例: Next.js, Express, Prisma"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">公開URL (任意)</label>
          <input
            type="url"
            name="url"
            value={formData.url}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-gray-900"
            placeholder="https://example.com"
          />
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={loading || uploading} // 💡 画像アップロード中もボタンを押せないようにロック
            className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:bg-gray-400"
          >
            {loading ? '登録中...' : 'この内容で登録する'}
          </button>
        </div>
      </form>
    </div>
  );
}