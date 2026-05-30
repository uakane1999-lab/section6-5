// frontend/src/app/admin/achievements/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';
import { Achievement } from '@/types/types'; // ★ 共通の型定義からインポート！
import AchievementForm from '@/components/admin/AchievementForm'; // ★ フォームコンポーネント
import AchievementList from '@/components/admin/AchievementList';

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

  const cancelEdit = () => {
    setEditId(null);
    setForm(EMPTY);
    setMessage('');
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

      {/* ★ 切り出したフォームコンポーネントを呼び出す */}
      <AchievementForm
        editId={editId}
        form={form}
        setForm={setForm}
        message={message}
        saving={saving}
        uploading={uploading}
        onImageUpload={handleImageUpload}
        onSubmit={handleSubmit}
        cancelEdit={cancelEdit}
      />

      {/* ★ 驚くほど短くなった一覧コンポーネント！ */}
      <AchievementList
        items={items}
        onEdit={startEdit}
        onDelete={handleDelete}
      />
    </div>
  );
}
