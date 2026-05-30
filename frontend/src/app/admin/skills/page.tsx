// frontend/src/app/admin/skills/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';
import { Skill, SkillFormData } from '@/types/types'; // ★型定義を共通ファイルから
import SkillForm from '@/components/admin/SkillForm'; // ★作成したフォーム
import SkillList from '@/components/admin/SkillList'; // ★作成した一覧

const EMPTY = { name: '', level: 80, category: 'フロントエンド' };

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<SkillFormData>(EMPTY);
  const [message, setMessage] = useState('');

  const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

  const fetchSkills = () =>
    fetch(`${BASE}/api/skills`)
      .then((r) => r.json())
      .then(setSkills)
      .finally(() => setLoading(false));

  useEffect(() => {
    fetchSkills();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getToken = () => auth.currentUser?.getIdToken();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const token = await getToken();
      const url = editId
        ? `${BASE}/api/admin/skills/${editId}`
        : `${BASE}/api/admin/skills`;
      const method = editId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw Error('保存に失敗しました');
      setMessage('✓ 保存しました');
      setForm(EMPTY);
      setEditId(null);
      fetchSkills();
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : 'エラー');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('このスキルを削除しますか？')) return;
    const token = await getToken();
    await fetch(`${BASE}/api/admin/skills/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchSkills();
  };

  const startEdit = (s: Skill) => {
    setEditId(s.id);
    setForm({ name: s.name, level: s.level, category: s.category });
    setMessage('');
  };

  // ★前回の教訓を活かして、キャンセル関数をはじめからしっかり配置！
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
        <p className="label-sm text-[#c9a84c] mb-2">Admin / Skills</p>
        <h1 className="font-display text-4xl font-light text-[#e94709]">
          スキル管理
        </h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* 左側：フォームコンポーネント */}
        <SkillForm
          editId={editId}
          form={form}
          setForm={setForm}
          message={message}
          saving={saving}
          onSubmit={handleSubmit}
          cancelEdit={cancelEdit}
        />

        {/* 右側：一覧コンポーネント */}
        <SkillList skills={skills} onEdit={startEdit} onDelete={handleDelete} />
      </div>
    </div>
  );
}
