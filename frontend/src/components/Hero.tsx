// src/components/Hero.tsx
import Link from 'next/link';
import { Profile } from '@/types/types';

// 引数（Props）の型定義だけを残します
interface HeroProps {
  profile: Profile | null;
}

export default function Hero({ profile }: HeroProps) {
  return (
    <section className="relative min-h-screen flex flex-col justify-end pb-20 px-6 md:px-16 pt-32 overflow-hidden bg-white">
      {/* 背景グリッド */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(233,71,9,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(233,71,9,0.04) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />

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
              {(profile as Profile).name
                .split('')
                .map((c: string, i: number) =>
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
              Creative
              <br />
              Developer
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
          {profile?.bio ||
            'フルスタックエンジニアとして、Web開発を中心に活動しています。'}
        </p>
        <div className="flex flex-wrap gap-4 animate-fade-up-d4">
          <Link href="#achievements" className="btn-gold">
            View Works
          </Link>
          <Link href="#contact" className="btn-ghost">
            Get In Touch
          </Link>
        </div>
      </div>

      {/* ★スクロールインジケーターの修正ポイント:
        `hidden md:flex` を追加しました。
        これによって「スマホでは非表示」になり、画面に余裕がある「タブレット・PCサイズ以上(md)」の時だけ中央下に美しく表示されます。
      */}
      <div className="absolute bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2 animate-fade-up-d5">
        <span className="label-sm text-[#ccc]">Scroll</span>
        <div className="w-px h-12 bg-gradient-to-b from-[#e94709]/40 to-transparent" />
      </div>
    </section>
  );
}
