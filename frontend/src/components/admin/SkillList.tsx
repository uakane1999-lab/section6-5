//src/components/admin/SkillList.tsx
import { Skill } from '@/types/types';

interface SkillListProps {
  skills: Skill[];
  onEdit: (s: Skill) => void;
  onDelete: (id: number) => Promise<void>;
}

export default function SkillList({
  skills,
  onEdit,
  onDelete,
}: SkillListProps) {
  return (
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
                  onClick={() => onEdit(s)}
                  className="label-sm text-[#6b6460] hover:text-[#c9a84c] transition-colors"
                >
                  編集
                </button>
                <button
                  onClick={() => onDelete(s.id)}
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
  );
}
