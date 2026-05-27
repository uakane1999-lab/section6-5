// frontend/src/app/admin/achievements/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';

interface Achievement {
  id: number;
  title: string;
  description: string;
  imageUrl: string | null;
  techStack: string | null;
  url: string | null;
}
const EMPTY = {
  title: '',
  description: '',
  imageUrl: '',
  techStack: '',
  url: '',
};

export default function AdminAchievementsPage() {
  const [items, setItems] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState('');

  const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

  const fetchItems = () =>
    fetch(`${BASE}/api/achievements`)
      .then((r) => r.json())
      .then(setItems)
      .finally(() => setLoading(false));

  useEffect(() => {
    fetchItems(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getToken = () => auth.currentUser?.getIdToken();

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const token = await getToken();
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const token = await getToken();
      const url = editId
        ? `${BASE}/api/admin/achievements/${editId}`
        : `${BASE}/api/admin/achievements`;
      const method = editId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('保存に失敗しました');
      setMessage('✓ 保存しました');
      setForm(EMPTY);
      setEditId(null);
      fetchItems();
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : 'エラー');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('この実績を削除しますか？')) return;
    const token = await getToken();
    await fetch(`${BASE}/api/admin/achievements/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchItems();
  };

  const startEdit = (item: Achievement) => {
    setEditId(item.id);
    setForm({
      title: item.title,
      description: item.description,
      imageUrl: item.imageUrl || '',
      techStack: item.techStack || '',
      url: item.url || '',
    });
    setMessage('');
    window.scrollTo(0, 0);
  };

  if (loading)
    return <div className="p-12 text-[#3a3a3a] text-sm">Loading...</div>;

  return (
    <div className="p-8 md:p-12">
      <div className="mb-10">
        <p className="label-sm text-black mb-2">Admin / Works</p>
        <h1 className="font-display text-4xl font-light text-[#e94709]">
          実績管理
        </h1>
      </div>

      {/* フォーム */}
      <div className="mb-12 bg-white border border-[#1a1a1a] p-8">
        <h2 className="label-sm text-[#6b6460] mb-8">
          {editId ? '✎ 編集中' : '+ 新規追加'}
        </h2>

        {message && (
          <div
            className={`mb-6 px-4 py-3 text-sm border ${
              message.startsWith('✓')
                ? 'border-[#c9a84c]/30 text-[#c9a84c]'
                : 'border-red-900/30 text-red-400'
            }`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="label-sm text-[#6b6460] block mb-3">
                タイトル *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                className="input-dark"
              />
            </div>
            <div>
              <label className="label-sm text-[#6b6460] block mb-3">URL</label>
              <input
                type="url"
                value={form.url}
                onChange={(e) =>
                  setForm((p) => ({ ...p, url: e.target.value }))
                }
                placeholder="https://..."
                className="input-dark"
              />
            </div>
          </div>

          <div>
            <label className="label-sm text-[#6b6460] block mb-3">
              説明文 *
            </label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              className="input-dark resize-none"
            />
          </div>

          <div>
            <label className="label-sm text-[#6b6460] block mb-3">
              技術スタック（カンマ区切り）
            </label>
            <input
              type="text"
              value={form.techStack}
              onChange={(e) =>
                setForm((p) => ({ ...p, techStack: e.target.value }))
              }
              placeholder="Next.js, TypeScript, Prisma"
              className="input-dark"
            />
          </div>

          {/* 画像 */}
          <div>
            <label className="label-sm text-[#6b6460] block mb-3">
              サムネイル画像
            </label>
            <div className="flex items-center gap-4">
              {form.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={form.imageUrl}
                  alt=""
                  className="w-20 h-14 object-cover border border-[#2a2a2a] grayscale"
                />
              )}
              <label className="btn-ghost text-xs cursor-pointer">
                {uploading ? 'アップロード中...' : '画像を選択'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </label>
              {form.imageUrl && (
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, imageUrl: '' }))}
                  className="label-sm text-[#3a3a3a] hover:text-red-400 transition-colors"
                >
                  削除
                </button>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="btn-gold disabled:opacity-40"
            >
              {saving ? '保存中...' : editId ? '更新する →' : '追加する →'}
            </button>
            {editId && (
              <button
                type="button"
                onClick={() => {
                  setEditId(null);
                  setForm(EMPTY);
                  setMessage('');
                }}
                className="btn-ghost"
              >
                キャンセル
              </button>
            )}
          </div>
        </form>
      </div>

      {/* 一覧 */}
      <div>
        <h2 className="label-sm text-[#6b6460] mb-6">
          登録済み実績 ({items.length})
        </h2>
        {items.length === 0 ? (
          <p className="text-sm text-[#e94709]">
            実績がまだ登録されていません。
          </p>
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 p-4 bg-white border border-[#1a1a1a]
                              hover:bg-[#f7f5f3] transition-colors"
              >
                {item.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-16 h-12 object-cover border border-[#2a2a2a] shrink-0 grayscale"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-black truncate">{item.title}</p>
                  {item.techStack && (
                    <p className="label-sm text-[#3a3a3a] mt-1 truncate">
                      {item.techStack}
                    </p>
                  )}
                </div>
                <div className="flex gap-3 shrink-0">
                  <button
                    onClick={() => startEdit(item)}
                    className="label-sm text-[#6b6460] hover:text-red-400 transition-colors"
                  >
                    編集
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="label-sm text-[#6b6460] hover:text-red-400 transition-colors"
                  >
                    削除
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
