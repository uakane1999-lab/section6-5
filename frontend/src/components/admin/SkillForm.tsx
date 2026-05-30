// 📁 src/components/admin/SkillForm.tsx
import { Skill, SkillFormData } from '@/types/types';

interface SkillFormProps {
  editId: Skill['id'] | null;
  form: SkillFormData;
  setForm: React.Dispatch<React.SetStateAction<SkillFormData>>; // ★スッキリ！
  message: string;
  saving: boolean;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  cancelEdit: () => void;
}

export default function SkillForm({
  editId,
  form,
  setForm,
  message,
  saving,
  onSubmit,
  cancelEdit,
}: SkillFormProps) {
  return (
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

      <form onSubmit={onSubmit} className="space-y-6">
        <div>
          <label className="label-sm text-[#6b6460] block mb-3">
            スキル名 *
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="TypeScript"
            className="input-dark"
          />
        </div>
        <div>
          <label className="label-sm text-[#6b6460] block mb-3">カテゴリ</label>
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
            熟練度: <span className="text-[#e94709]">{form.level}%</span>
          </label>
          <input
            type="range"
            min={1}
            max={100}
            value={form.level}
            onChange={(e) =>
              setForm((p) => ({ ...p, level: Number(e.target.value) }))
            }
            className="w-full accent-[#e94709]/80 bg-transparent"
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
            <button type="button" onClick={cancelEdit} className="btn-ghost">
              キャンセル
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
