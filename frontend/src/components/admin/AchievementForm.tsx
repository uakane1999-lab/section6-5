//src/components/admin/AchievementForm.tsx
import { Achievement } from '@/types/types'; // ★これで警告が消えます！

interface AchievementFormProps {
  editId: Achievement['id'] | null; // ★Achievementのid（数値型）であることを明示！
  form: {
    title: string;
    description: string;
    imageUrl: string;
    techStack: string;
    url: string;
  };
  setForm: React.Dispatch<
    React.SetStateAction<{
      title: string;
      description: string;
      imageUrl: string;
      techStack: string;
      url: string;
    }>
  >;
  message: string;
  saving: boolean;
  uploading: boolean;
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  cancelEdit: () => void; // ★名前を「cancelEdit」に統一！
}

// function の受け取り部分も「cancelEdit」にします
export default function AchievementForm({
  editId,
  form,
  setForm,
  message,
  saving,
  uploading,
  onImageUpload,
  onSubmit,
  cancelEdit, // ★ここも変更
}: AchievementFormProps) {
  return (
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

      <form onSubmit={onSubmit} className="space-y-6">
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
              onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
              placeholder="https://..."
              className="input-dark"
            />
          </div>
        </div>

        <div>
          <label className="label-sm text-[#6b6460] block mb-3">説明文 *</label>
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
                onChange={onImageUpload}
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
            <button type="button" onClick={cancelEdit} className="btn-ghost">
              キャンセル
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
