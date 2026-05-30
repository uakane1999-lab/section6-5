import { Profile } from '@/types/types';

interface AboutProps {
  profile: Profile | null;
}

export default function About({ profile }: AboutProps) {
  return (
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
              <img
                src={(profile as Profile).imageUrl!}
                alt={(profile as Profile).name}
                className="relative w-full max-w-sm mx-auto aspect-square object-cover  transition-all duration-700"
              />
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
            <p className="label-sm text-[#e94709] mb-6">
              {profile?.title || 'Developer'}
            </p>
            <p className="text-sm text-[#666] leading-8">
              {profile?.bio || 'プロフィールを管理画面から設定してください。'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
