// frontend/src/app/admin/skills/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';

interface Skill {
  id: number;
  name: string;
  level: number;
  category: string;
}
const EMPTY = { name: '', level: 80, category: 'フロントエンド' };

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState('');

  const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

  const fetchSkills = () =>
    fetch(`${BASE}/api/skills`)
      .then((r) => r.json())
      .then(setSkills)
      .finally(() => setLoading(false));

  useEffect(() => {
    fetchSkills(); // eslint-disable-next-line react-hooks/exhaustive-deps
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
      if (!res.ok) throw new Error('保存に失敗しました');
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
        {/* フォーム */}
        <div>
          <h2 className="label-sm text-[#6b6460] mb-6">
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
            <div>
              <label className="label-sm text-[#6b6460] block mb-3">
                スキル名 *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="TypeScript"
                className="input-dark"
              />
            </div>
            <div>
              <label className="label-sm text-[#6b6460] block mb-3">
                カテゴリ
              </label>
              <input
                type="text"
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({ ...p, category: e.target.value }))
                }
                placeholder="フロントエンド / バックエンド など"
                className="input-dark"
              />
            </div>
            <div>
              <label className="label-sm text-[#6b6460] block mb-3">
                熟練度: <span className="text-[#c9a84c]">{form.level}%</span>
              </label>
              <input
                type="range"
                min={1}
                max={100}
                value={form.level}
                onChange={(e) =>
                  setForm((p) => ({ ...p, level: Number(e.target.value) }))
                }
                className="w-full accent-[#c9a84c] bg-transparent"
              />
              <div className="flex justify-between label-sm text-[#3a3a3a] mt-1">
                <span>0</span>
                <span>50</span>
                <span>100</span>
              </div>
            </div>
            <div className="flex gap-3">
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
            登録済みスキル ({skills.length})
          </h2>
          {skills.length === 0 ? (
            <p className="text-sm text-[#3a3a3a]">
              スキルがまだ登録されていません。
            </p>
          ) : (
            <div className="space-y-2">
              {skills.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center gap-4 p-4 bg-[#f7f5f3] border border-black/50
                                hover:border-[#e94709] transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm text-[#e94709] truncate">
                        {s.name}
                      </span>
                      <span className="label-sm text-[#7a6230] shrink-0">
                        {s.level}%
                      </span>
                    </div>
                    <div className="h-px bg-[#1a1a1a]">
                      <div
                        className="h-full bg-[#c9a84c]/50"
                        style={{ width: `${s.level}%` }}
                      />
                    </div>
                    <p className="label-sm text-[#3a3a3a] mt-1">{s.category}</p>
                  </div>
                  <div className="flex gap-3 shrink-0">
                    <button
                      onClick={() => startEdit(s)}
                      className="label-sm text-[#6b6460] hover:text-[#c9a84c] transition-colors"
                    >
                      編集
                    </button>
                    <button
                      onClick={() => handleDelete(s.id)}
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
    </div>
  );
}
