// frontend/src/app/page.tsx 朱色パターン-----------------------------------------------------------------
import Link from 'next/link';
import ContactForm from '@/components/ContactForm';

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

async function getData() {
  const safeFetch = async (url: string) => {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      return res.ok ? res.json() : null;
    } catch {
      console.warn(`[getData] fetch failed: ${url}`);
      return null;
    }
  };
  const [achievements, profile, skills] = await Promise.all([
    safeFetch(`${BASE}/api/achievements`),
    safeFetch(`${BASE}/api/profile`),
    safeFetch(`${BASE}/api/skills`),
  ]);
  return {
    achievements: achievements ?? [],
    profile:      profile      ?? null,
    skills:       skills       ?? [],
  };
}

interface Achievement {
  id: number; title: string; description: string;
  imageUrl: string | null; techStack: string | null; url: string | null;
}
interface Profile {
  id: number; name: string; title: string; bio: string; imageUrl: string | null;
}
interface Skill {
  id: number; name: string; level: number; category: string;
}

export default async function Home() {
  const { achievements, profile, skills } = await getData();

  const skillGroups = (skills as Skill[]).reduce<Record<string, Skill[]>>((acc, s) => {
    (acc[s.category] = acc[s.category] || []).push(s);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-white text-[#111]">

      {/* ======== ナビゲーション ======== */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 py-5
                      bg-white/90 backdrop-blur-sm border-b border-[#e0dcd8]">
        <span className="font-display text-xl tracking-widest text-[#e94709] font-light">
          PORTFOLIO
        </span>
        <div className="flex items-center gap-6 md:gap-10">
          <Link href="#about"        className="label-sm text-[#999] hover:text-[#e94709] transition-colors hidden md:block">About</Link>
          <Link href="#achievements" className="label-sm text-[#999] hover:text-[#e94709] transition-colors hidden md:block">Works</Link>
          <Link href="#skills"       className="label-sm text-[#999] hover:text-[#e94709] transition-colors hidden md:block">Skills</Link>
          <Link href="#contact"      className="label-sm text-[#999] hover:text-[#e94709] transition-colors hidden md:block">Contact</Link>
          <Link href="/admin/login"
                className="label-sm px-4 py-2 border border-[#e94709]/40 text-[#e94709]/70
                           hover:border-[#e94709] hover:text-[#e94709] transition-all duration-300">
            Admin
          </Link>
        </div>
      </nav>

      {/* ======== ヒーロー ======== */}
      <section className="relative min-h-screen flex flex-col justify-end pb-20 px-6 md:px-16 pt-32 overflow-hidden bg-white">
        {/* 背景グリッド */}
        <div className="absolute inset-0 pointer-events-none"
             style={{ backgroundImage: 'linear-gradient(rgba(233,71,9,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(233,71,9,0.04) 1px, transparent 1px)', backgroundSize: '80px 80px' }} />

        {/* 大きなナンバー */}
        <span className="absolute top-24 right-8 md:right-16 font-display text-[20vw] text-[#e94709]/[0.08] leading-none select-none pointer-events-none">
          01
        </span>

        <div className="relative max-w-6xl">
          <p className="label-sm text-[#e94709] mb-6 animate-fade-up">
            ― Welcome to my portfolio
          </p>
          <h1 className="display-xl text-[#111] mb-6 animate-fade-up-d1">
              {profile?.name ? (
                <>
                  {(profile as Profile).name.split('').map((c: string, i: number) =>
                    c === ' ' ? (
                      <span key={i}>&nbsp;</span>
                    ) : (
                      <span
                        key={i}
                        className={`inline-block hover:-translate-y-1 transition-transform duration-200 ${
                          i === 3 ? 'text-[#e94709]' : ''
                        }`}
                      >
                        {c}
                      </span>
                    )
                  )}
                </>
              ) : (
                <>
                  Creative<br />Developer
                </>
              )}
          </h1>

          {profile?.title && (
            <p className="font-display text-2xl md:text-3xl text-[#e94709] font-light mb-6 animate-fade-up-d2">
              {(profile as Profile).title}
            </p>
          )}
          <div className="gold-rule w-24 mb-8 animate-fade-up-d2" />
          <p className="max-w-xl text-sm text-[#666] leading-relaxed mb-10 animate-fade-up-d3">
            {profile?.bio || 'フルスタックエンジニアとして、Web開発を中心に活動しています。'}
          </p>
          <div className="flex flex-wrap gap-4 animate-fade-up-d4">
            <Link href="#achievements" className="btn-gold">View Works</Link>
            <Link href="#contact"      className="btn-ghost">Get In Touch</Link>
          </div>
        </div>

        {/* スクロールインジケーター */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-fade-up-d5">
          <span className="label-sm text-[#ccc]">Scroll</span>
          <div className="w-px h-12 bg-gradient-to-b from-[#e94709]/40 to-transparent" />
        </div>
      </section>

      {/* ======== About / Profile ======== */}
      <section id="about" className="py-24 md:py-32 px-6 md:px-16 bg-[#f7f5f3]">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end gap-4 mb-16">
            <span className="label-sm text-[#e94709]">02</span>
            <div className="gold-rule flex-1 max-w-16" />
            <h2 className="display-md text-[#111]">About</h2>
            <div className="gold-rule flex-1" />
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* アバター */}
            <div className="relative">
              <div className="absolute -inset-px bg-gradient-to-br from-[#e94709]/10 to-transparent rounded-sm" />
              {profile?.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={(profile as Profile).imageUrl!} alt={(profile as Profile).name}
                     className="relative w-full max-w-sm mx-auto aspect-square object-cover  transition-all duration-700" />
              ) : (
                <div className="relative w-full max-w-sm mx-auto aspect-square bg-white border border-[#e0dcd8] flex items-center justify-center">
                  <span className="font-display text-7xl text-[#ddd]">
                    {profile?.name?.[0] || '?'}
                  </span>
                </div>
              )}
              <div className="absolute -bottom-4 -right-4 w-24 h-24 border border-[#e94709]/20" />
            </div>

            {/* テキスト */}
            <div>
              <p className="font-display text-4xl font-light text-[#111] mb-2">
                {profile?.name || 'Name'}
              </p>
              <p className="label-sm text-[#e94709] mb-6">{profile?.title || 'Developer'}</p>
              <p className="text-sm text-[#666] leading-8">
                {profile?.bio || 'プロフィールを管理画面から設定してください。'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ======== 実績 ======== */}
      <section id="achievements" className="py-24 md:py-32 px-6 md:px-16 bg-white">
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
                <article key={item.id}
                         className="group bg-white hover:bg-[#fdf9f8] transition-colors duration-500 flex flex-col">
                  {/* サムネイル */}
                  <div className="relative overflow-hidden aspect-video bg-[#f7f5f3]">
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.imageUrl} alt={item.title}
                           className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105
                                      transition-all duration-700" />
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
                    <p className="text-xs text-[#666] leading-6 line-clamp-3 flex-1">{item.description}</p>

                    {item.techStack && (
                      <div className="mt-4 flex flex-wrap gap-1">
                        {item.techStack.split(',').map((t) => (
                          <span key={t} className="label-sm text-[#e94709]/70 bg-[#e94709]/5 px-2 py-1 border border-[#e94709]/10">
                            {t.trim()}
                          </span>
                        ))}
                      </div>
                    )}

                    {item.url && (
                      <a href={item.url} target="_blank" rel="noopener noreferrer"
                         className="mt-4 label-sm text-[#999] hover:text-[#e94709] transition-colors inline-flex items-center gap-1">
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

      {/* ======== スキル ======== */}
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
                          <span className="text-sm text-[#111]">{skill.name}</span>
                          <span className="label-sm text-[#e94709]/70">{skill.level}%</span>
                        </div>
                        <div className="h-px bg-[#e0dcd8] relative">
                          <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#e94709] to-[#ff6a30] transition-all duration-1000"
                               style={{ width: `${skill.level}%` }} />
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

      {/* ======== コンタクト ======== */}
      <section id="contact" className="py-24 md:py-32 px-6 md:px-16 bg-white">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-end gap-4 mb-16">
            <span className="label-sm text-[#e94709]">05</span>
            <div className="gold-rule flex-1 max-w-16" />
            <h2 className="display-md text-[#111]">Contact</h2>
            <div className="gold-rule flex-1" />
          </div>
          <p className="text-sm text-[#666] mb-10 leading-relaxed">
            お仕事のご依頼やご質問は、以下のフォームよりお気軽にご連絡ください。
          </p>
          <ContactForm />
        </div>
      </section>

      {/* ======== 回転寿司 ======== */}
      <section className="relative overflow-hidden" style={{ height: '160px' }}>
        {/* レーン背景：画面幅いっぱいに敷く
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat"
             style={{ backgroundImage: "url('/sushi-lane.png')" }} />
        {/* 背景を少し暗くして寿司を見やすく */}
        {/* <div className="absolute inset-0 bg-white/30" /> */} 
        
        {/* コンベア：画面幅を超えて流れる */}
        <div className="sushi-track absolute inset-0 flex items-center">
          <div className="sushi-reel">
            {/* 1セット目 */}
            {[1,2,3,4,5,6,7,8,9,10].map((n, i) => (
              <img key={`a${i}`} src={`/sushi/sushi${n}.png`} alt={`sushi${n}`}
                   className="sushi-item" />
            ))}
            {/* 2セット目（ループのつなぎ目を埋める） */}
            {[1,2,3,4,5,6,7,8,9,10].map((n, i) => (
              <img key={`b${i}`} src={`/sushi/sushi${n}.png`} alt={`sushi${n}`}
                   className="sushi-item" />
            ))}
            {/* 3セット目（大きい画面でも途切れないよう念のため） */}
            {[1,2,3,4,5,6,7,8,9,10].map((n, i) => (
              <img key={`c${i}`} src={`/sushi/sushi${n}.png`} alt={`sushi${n}`}
                   className="sushi-item" />
            ))}
            {/* 4セット目（translateX -50% のターゲット） */}
            {[1,2,3,4,5,6,7,8,9,10].map((n, i) => (
              <img key={`d${i}`} src={`/sushi/sushi${n}.png`} alt={`sushi${n}`}
                   className="sushi-item" />
            ))}
          </div>
        </div>
      </section>

      {/* ======== フッター ======== */}
      <footer className="py-8 px-6 md:px-16 border-t border-[#e0dcd8] bg-white">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <span className="font-display text-sm text-[#ccc] tracking-widest">PORTFOLIO</span>
          <span className="label-sm text-[#ccc]">© {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}