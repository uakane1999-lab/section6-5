import { Achievement } from '@/types/types';

interface WorksProps {
  achievements: Achievement[];
}

export default function Works({ achievements }: WorksProps) {
  return (
    <section
      id="achievements"
      className="py-24 md:py-32 px-6 md:px-16 bg-white"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end gap-4 mb-16">
          <span className="label-sm text-[#e94709]">03</span>
          <div className="gold-rule flex-1 max-w-16" />
          <h2 className="display-md text-[#111]">Works</h2>
          <div className="gold-rule flex-1" />
        </div>

        {(achievements as Achievement[]).length === 0 ? (
          <div className="text-center py-20 border border-dashed border-[#e0dcd8]">
            <p className="label-sm text-[#ccc]">No works yet</p>
          </div>
        ) : (
          <div className="grid gap-px bg-[#e0dcd8] border border-[#e0dcd8] sm:grid-cols-2 lg:grid-cols-3">
            {(achievements as Achievement[]).map((item, i) => (
              <article
                key={item.id}
                className="group bg-white hover:bg-[#fdf9f8] transition-colors duration-500 flex flex-col"
              >
                {/* サムネイル */}
                <div className="relative overflow-hidden aspect-video bg-[#f7f5f3]">
                  {item.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105
                                      transition-all duration-700"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="font-display text-5xl text-[#ddd]">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-[#e94709]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>

                {/* コンテンツ */}
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-display text-xl font-light text-[#111] group-hover:text-[#e94709] transition-colors">
                      {item.title}
                    </h3>
                    <span className="label-sm text-[#ccc] ml-2 shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <p className="text-xs text-[#666] leading-6 line-clamp-3 flex-1">
                    {item.description}
                  </p>

                  {item.techStack && (
                    <div className="mt-4 flex flex-wrap gap-1">
                      {item.techStack.split(',').map((t) => (
                        <span
                          key={t}
                          className="label-sm text-[#e94709]/70 bg-[#e94709]/5 px-2 py-1 border border-[#e94709]/10"
                        >
                          {t.trim()}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 label-sm text-[#999] hover:text-[#e94709] transition-colors inline-flex items-center gap-1"
                    >
                      View Project <span>→</span>
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
