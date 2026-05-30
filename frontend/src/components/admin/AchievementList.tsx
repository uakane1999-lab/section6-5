// src/components/admin/AchievementList.tsx
import { Achievement } from '@/types/types';

interface AchievementListProps {
  items: Achievement[];
  onEdit: (item: Achievement) => void;
  onDelete: (id: number) => Promise<void>;
}

export default function AchievementList({
  items,
  onEdit,
  onDelete,
}: AchievementListProps) {
  return (
    <div>
      <h2 className="label-sm text-[#6b6460] mb-6">
        登録済み実績 ({items.length})
      </h2>
      {items.length === 0 ? (
        <p className="text-sm text-[#e94709]">実績がまだ登録されていません。</p>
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
                  onClick={() => onEdit(item)}
                  className="label-sm text-[#6b6460] hover:text-red-400 transition-colors"
                >
                  編集
                </button>
                <button
                  onClick={() => onDelete(item.id)}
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
