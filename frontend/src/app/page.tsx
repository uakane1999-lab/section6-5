// frontend/src/app/page.tsx
import Link from 'next/link';
import ContactForm from '@/components/ContactForm'; // 👈 🔥これをファイルの最上部（Linkの次など）に追記

// バックエンドの公開APIから実績一覧を取得する関数 (サーバーコンポーネント)
async function getAchievements() {
  try {
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
      const res = await fetch(`${baseUrl}/api/achievements`, {
        cache: 'no-store',
      });
    if (!res.ok) {
      throw new Error('データの取得に失敗しました');
    }
    return res.json();
  } catch (error) {
    console.error('トップページデータ取得エラー:', error);
    return []; // エラー時は空配列を返して画面がクラッシュするのを防ぐ
  }
}

// 型定義
interface Achievement {
  id: number;
  title: string;
  description: string;
  imageUrl: string | null;
  techStack: string | null;
  url: string | null;
}

export default async function Home() {
  const achievements: Achievement[] = await getAchievements();

  return (
    <div className="space-y-16 py-8">
      {/* 🚀 ヒーローセクション（自己紹介の掴み） */}
      <section className="text-center space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
          Welcome to My Portfolio
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-gray-600">
          こんにちは！こちらは私の制作実績やスキルをまとめたポートフォリオサイトです。
          Next.js、Express、Prisma、MySQLなどの技術を用いてフルスタックに開発を行っています。
        </p>
        <div className="pt-4">
          <Link
            href="#contact"
            className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-5 py-3 text-base font-medium text-white shadow hover:bg-indigo-500"
          >
            お問い合わせはこちら
          </Link>
        </div>
      </section>

      <hr className="border-gray-200" />

      {/* 🛠️ 実績一覧セクション（カード型デザイン） */}
      <section className="space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">制作実績 (Achievements)</h2>
          <p className="mt-2 text-sm text-gray-500">これまでに開発したプロジェクトの一部です。</p>
        </div>

        {achievements.length === 0 ? (
          <p className="text-center text-gray-500 py-12">現在、表示できる実績がありません。</p>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {achievements.map((item) => (
              <div key={item.id} className="flex flex-col overflow-hidden rounded-lg bg-white shadow-md border border-gray-100 transition-all hover:shadow-lg">
                {/* アイキャッチ画像 */}
                <div className="flex-shrink-0 bg-gray-100">
                  {item.imageUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      className="h-48 w-full object-cover"
                      src={item.imageUrl}
                      alt={item.title}
                    />
                  ) : (
                    <div className="flex h-48 w-full items-center justify-center text-gray-400">
                      <span>No Image</span>
                    </div>
                  )}
                </div>

                {/* カードコンテンツ */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900">{item.title}</h3>
                    <p className="mt-3 text-sm text-gray-600 line-clamp-3">{item.description}</p>
                  </div>
                  
                  {/* 技術スタック＆リンク */}
                  <div className="mt-6">
                    {item.techStack && (
                      <div className="mb-4">
                        <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">使用技術:</span>
                        <p className="text-xs text-gray-500 mt-0.5">{item.techStack}</p>
                      </div>
                    )}
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-indigo-600 hover:text-indigo-500 inline-flex items-center gap-1"
                      >
                        サイトを見る <span>→</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <hr className="border-gray-200" />

      {/* 📬 問い合わせセクション（次のステップの土台） */}
      <section id="contact" className="mx-auto max-w-lg space-y-6 pt-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">Contact</h2>
          <p className="mt-2 text-sm text-gray-500">お仕事のご依頼やご質問は、以下のフォーム（準備中）よりお気軽にご連絡ください。</p>
        </div>
        
        {/* ※ ここに次のステップで本物の問い合わせフォームを実装します */}
        <ContactForm />
      </section>
    </div>
  );
}