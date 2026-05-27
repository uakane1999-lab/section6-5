// frontend/src/app/admin/page.tsx
import Link from 'next/link';

const cards = [
  {
    href: '/admin/profile',
    label: 'Profile',
    desc: 'プロフィール・肩書き・画像',
    icon: '○',
  },
  {
    href: '/admin/achievements',
    label: 'Works',
    desc: '制作実績の追加・編集・削除',
    icon: '◻',
  },
  {
    href: '/admin/skills',
    label: 'Skills',
    desc: 'スキルと熟練度の管理',
    icon: '◇',
  },
];

export default function AdminDashboard() {
  return (
    <div className="p-8 md:p-12">
      <div className="mb-10">
        <p className="label-sm text-black mb-2">Admin Panel</p>
        <h1 className="font-display text-4xl font-light text-[#e94709]">
          Dashboard
        </h1>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 max-w-2xl">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="group card-dark p-6 block hover:-translate-y-0.5 transition-all duration-300"
          >
            <span className="text-2xl text-black/40 group-hover:text-[#c9a84c] transition-colors mb-4 block">
              {c.icon}
            </span>
            <p className="font-display text-xl text-[#e94709] mb-1">
              {c.label}
            </p>
            <p className="text-xs text-[#6b6460] leading-5">{c.desc}</p>
          </Link>
        ))}
      </div>

      <div className="mt-10">
        <Link
          href="/"
          className="label-sm text-[#3a3a3a] hover:text-[#e94709] transition-colors"
        >
          ← ポートフォリオを見る
        </Link>
      </div>
    </div>
  );
}
