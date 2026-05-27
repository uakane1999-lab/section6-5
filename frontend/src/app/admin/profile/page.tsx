// frontend/src/app/admin/profile/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';

export default function AdminProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    name: '',
    title: '',
    bio: '',
    imageUrl: '',
  });

  const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

  // 現在のプロフィール取得
  useEffect(() => {
    fetch(`${BASE}/api/profile`)
      .then((r) => r.json())
      .then((data) => {
        if (data) {
          setForm({
            name: data.name || '',
            title: data.title || '',
            bio: data.bio || '',
            imageUrl: data.imageUrl || '',
          });
        }
      })
      .finally(() => setLoading(false));
  }, [BASE]);

  // 画像アップロード
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch(`${BASE}/api/admin/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      setForm((p) => ({ ...p, imageUrl: data.imageUrl }));
    } finally {
      setUploading(false);
    }
  };

  // 保存
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch(`${BASE}/api/admin/profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('保存に失敗しました');
      setMessage('✓ 保存しました');
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : 'エラーが発生しました');
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return <div className="p-12 text-[#3a3a3a] text-sm">Loading...</div>;

  return (
    <div className="p-8 md:p-12 max-w-2xl">
      <div className="mb-10">
        <p className="label-sm text-black mb-2">Admin / Profile</p>
        <h1 className="font-display text-4xl font-light text-[#e94709]">
          プロフィール編集
        </h1>
      </div>

      {message && (
        <div
          className={`mb-6 px-4 py-3 text-sm border ${
            message.startsWith('✓')
              ? 'border-[#c9a84c]/30 text-[#c9a84c] bg-[#c9a84c]/5'
              : 'border-red-900/30 text-red-400 bg-red-900/10'
          }`}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* アバター */}
        <div>
          <label className="label-sm text-[#6b6460] block mb-4">
            プロフィール画像
          </label>
          <div className="flex items-center gap-6">
            {form.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={form.imageUrl}
                alt="avatar"
                className="w-20 h-20 object-cover border border-[#2a2a2a] grayscale"
              />
            ) : (
              <div
                className="w-20 h-20 bg-[#141414] border border-[#2a2a2a] flex items-center justify-center
                              font-display text-3xl text-[#3a3a3a]"
              >
                {form.name?.[0] || '?'}
              </div>
            )}
            <label className="btn-ghost text-xs cursor-pointer">
              {uploading ? 'アップロード中...' : '画像を変更'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
            </label>
          </div>
        </div>

        {/* 名前 */}
        <div>
          <label className="label-sm text-[#6b6460] block mb-3">お名前 *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="山田 太郎"
            className="input-dark"
          />
        </div>

        {/* 肩書き */}
        <div>
          <label className="label-sm text-[#6b6460] block mb-3">肩書き</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="フルスタックエンジニア"
            className="input-dark"
          />
        </div>

        {/* 自己紹介 */}
        <div>
          <label className="label-sm text-[#6b6460] block mb-3">
            自己紹介文
          </label>
          <textarea
            rows={6}
            value={form.bio}
            onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
            placeholder="自己紹介文をここに入力してください..."
            className="input-dark resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn-gold disabled:opacity-40"
        >
          {saving ? '保存中...' : '変更を保存する →'}
        </button>
      </form>
    </div>
  );
}
