import { Skill } from '@/types/types';

interface SkillsProps {
  skills: Skill[];
}

export default function Skills({ skills }: SkillsProps) {
  // カテゴリーごとにグループ化する処理をコンポーネント内に隠蔽
  const skillGroups = skills.reduce<Record<string, Skill[]>>((acc, s) => {
    (acc[s.category] = acc[s.category] || []).push(s);
    return acc;
  }, {});

  return (
    <section id="skills" className="py-24 md:py-32 px-6 md:px-16 bg-[#f7f5f3]">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end gap-4 mb-16">
          <span className="label-sm text-[#e94709]">04</span>
          <div className="gold-rule flex-1 max-w-16" />
          <h2 className="display-md text-[#111]">Skills</h2>
          <div className="gold-rule flex-1" />
        </div>

        {Object.keys(skillGroups).length === 0 ? (
          <div className="text-center py-20 border border-dashed border-[#e0dcd8]">
            <p className="label-sm text-[#ccc]">No skills yet</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
            {Object.entries(skillGroups).map(([category, catSkills]) => (
              <div key={category}>
                <p className="label-sm text-[#e94709] mb-6 pb-2 border-b border-[#e94709]/20">
                  {category}
                </p>
                <div className="space-y-5">
                  {catSkills.map((skill) => (
                    <div key={skill.id}>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-[#111]">
                          {skill.name}
                        </span>
                        <span className="label-sm text-[#e94709]/70">
                          {skill.level}%
                        </span>
                      </div>
                      <div className="h-px bg-[#e0dcd8] relative">
                        <div
                          className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#e94709] to-[#ff6a30] transition-all duration-1000"
                          style={{ width: `${skill.level}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
