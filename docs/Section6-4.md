# 4日目：ブラッシュアップ、環境変数、テスト・調整
Firebase config等の環境変数化、未認証時の404挙動の最終確認、全体のUI調整。

## Issue #5: トップページ・問い合わせフォームの実装と環境変数の整理
1. ステップ1：トップページ（実績一覧）の表示（Next.js）
以前エラーが出ていた frontend/src/app/page.tsx を修正し、バックエンドからデータを取得して、綺麗におしゃれなカード形式で実績を表示します。

2. ステップ2：問い合わせフォームの実装（フロント＆バック）
名前、メールアドレス、内容を入力して送信すると、バックエンドへ届く仕組みを作ります（今回はデータベースへ保存、またはコンソール出力まで）。

3. ステップ3：環境変数の整理（.env）
APIのURL（http://localhost:4000）などがコード内に直書きされているのを、環境変数にまとめてスッキリさせます。

## ステップ1：フロントエンドの実装：トップページの進化
frontend/src/app/page.tsx を開き、中身を以下のコードで丸ごと上書き保存してください。
```
// frontend/src/app/page.tsx
import Link from 'next/link';

// バックエンドの公開APIから実績一覧を取得する関数 (サーバーコンポーネント)
async function getAchievements() {
  try {
    const res = await fetch('http://localhost:4000/api/achievements', {
      cache: 'no-store', // 常に最新のデータを取得する設定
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
        <div className="rounded-lg bg-gray-50 p-6 text-center text-gray-400 border border-dashed border-gray-300">
          ここに問い合わせフォームが入ります
        </div>
      </section>
    </div>
  );
}
```
ファイルを保存したら、フロントとバックのサーバーを起動した状態で、ブラウザで http://localhost:3000/（一般公開用のトップページ）を開いてみてください。
先ほど管理画面から画像付きで登録した実績データや、シードデータの「ECサイトのリニューアルプロジェクト」などが、綺麗な3列（または2列）のカード形式で並んで表示されていますでしょうか？
先ほど苦労して追加した「使用技術（techStack）」も、カードの下部にばっちり表示されているはずです！

## ステップ2：1. バックエンド（Express）に問い合わせ受付APIを追加
まずはバックエンド側で、フォームから送られてくるデータを受け止めるAPI（POST /api/contact）を作ります。

backend/src/index.ts を開き、公開APIのエリア（app.get('/api/achievements', ...) のすぐ下あたり）に、以下のコードを追記してください。
```
// backend/src/index.ts

// --- 公開API（誰でも見られる） ---
app.get('/api/achievements', async (req, res) => {
  // ...（既存のコード）...
});

// 📬 🔥新規追記：問い合わせ受付API（一般公開用なので checkAuth は不要！）
app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;

  // 簡単なバリデーション（必須チェック）
  if (!name || !email || !message) {
    res.status(400).json({ error: '名前、メールアドレス、内容は必須項目です。' });
    return;
  }

  try {
    // 💡 今回はまず、届いた内容をバックエンドのターミナルに表示して確認します
    console.log('====== 📬 新しい問い合わせを受信しました ======');
    console.log(`お名前: ${name}`);
    console.log(`メール: ${email}`);
    console.log(`件名  : ${subject || '（件名なし）'}`);
    console.log(`内容  : \n${message}`);
    console.log('==============================================');

    // フロントエンドに正常終了のレスポンスを返す
    res.status(200).json({ message: '問い合わせ内容を受け付けました。' });
  } catch (error) {
    console.error('❌ 問い合わせ処理エラー:', error);
    res.status(500).json({ error: 'サーバー側でエラーが発生しました。' });
  }
});
```
## ステップ3：フロントエンド（Next.js）の問い合わせフォーム作成
次に、トップページの下部にあった「準備中」のエリアを、本物の入力フォームに置き換えます。
状態管理（入力値の保持など）が必要になるため、コンポーネント化してトップページに埋め込みましょう。

① フォーム専用のコンポーネントを作る
frontend/src/components/ContactForm.tsx というファイルを新しく作成し、以下のコードを貼り付けて保存してください。
```
// frontend/src/components/ContactForm.tsx
'use client';

import { useState } from 'react';

export default function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const res = await fetch('http://localhost:4000/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        throw new Error('送信に失敗しました。時間をおいて再度お試しください。');
      }

      setSuccess(true);
      // 送信が成功したらフォームを空にする
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-lg bg-white p-6 shadow-md border border-gray-100">
      {success && (
        <div className="mb-4 rounded-md bg-green-50 p-4 text-sm text-green-800">
          お問い合わせありがとうございました。送信が完了しました！
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">お名前 *</label>
          <input
            type="text"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-gray-900"
            placeholder="山田 太郎"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">メールアドレス *</label>
          <input
            type="email"
            name="email"
            required
            value={formData.email}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-gray-900"
            placeholder="your@email.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">件名</label>
          <input
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-gray-900"
            placeholder="ご仕事のご依頼について"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">お問い合わせ内容 *</label>
          <textarea
            name="message"
            required
            rows={5}
            value={formData.message}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-gray-900"
            placeholder="こちらにお問い合わせ内容をご記入ください。"
          />
        </div>

        <div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:bg-gray-400"
          >
            {loading ? '送信中...' : 'メッセージを送信する'}
          </button>
        </div>
      </form>
    </div>
  );
}
```

② トップページにフォームを埋め込む
frontend/src/app/page.tsx を開き、作ったコンポーネントを最下部にインポートして配置します。

ファイルの先頭にインポート文を追加し、一番下の 📬 問い合わせセクション の中身を書き換えます。
```
// frontend/src/app/page.tsx
import Link from 'next/link';
import ContactForm from '@/components/ContactForm'; // 👈 🔥これをファイルの最上部（Linkの次など）に追記

// ... (中間の getAchievements や Home() の中身はそのまま) ...

      <hr className="border-gray-200" />

      {/* 📬 問い合わせセクション */}
      <section id="contact" className="mx-auto max-w-lg space-y-6 pt-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">Contact</h2>
          <p className="mt-2 text-sm text-gray-500">お仕事のご依頼やご質問は、以下のフォームよりお気軽にご連絡ください。</p>
        </div>
        
        {/* 👈 🔥「準備中」だったグレーの枠を、この1行に置き換えます */}
        <ContactForm /> 
      </section>
    </div>
  );
}
```
疎通テストをしてみよう！
ファイルをすべて保存したら、ブラウザで http://localhost:3000/ の一番下までスクロールしてください。

1. 綺麗なお問い合わせフォームが出現していることを確認します。
2. 名前、メール、件名、内容に適当なテスト文字を入力して「メッセージを送信する」をポチッと押します。
3. フォーム上部に緑色の「送信が完了しました！」というメッセージが表示されるか確認します。
4. 【超重要チェック】 VS Codeでバックエンド（Express）を動かしている側のターミナル画面 を覗いてみてください！
ターミナルに、
====== 📬 新しい問い合わせを受信しました ======
から始まるログが、自分が今フォームに入力した内容の通りにリアルタイムでドバッと出力されていれば、フロントとバックの連携が完璧に成功しています！

## ステップ4：フロントエンドの .env.local に追記
Next.js（フロントエンド）のルートディレクトリにある frontend/.env.local ファイルを開いてください。

一番下に、バックエンドのベースURLを以下の名前で追記します。

```
# frontend/.env.local

# 💡 既存のFirebase設定などの下に追記してください
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```
## ステップ5：フロントエンドのコードを環境変数に書き換える
① トップページ（frontend/src/app/page.tsx）
frontend/src/app/page.tsx を開き、上部の getAchievements 関数内にある fetch のURLを書き換えます。

```
// 変更前: const res = await fetch('http://localhost:4000/api/achievements', {
// 変更後:
const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
const res = await fetch(`${baseUrl}/api/achievements`, {
  cache: 'no-store',
});
```
② 問い合わせフォーム（frontend/src/components/ContactForm.tsx）
frontend/src/components/ContactForm.tsx を開き、handleSubmit 内の fetch を書き換えます。
```
// 変更前: const res = await fetch('http://localhost:4000/api/contact', {
// 変更後:
const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
const res = await fetch(`${baseUrl}/api/contact`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(formData),
});
```
③ 新規実績登録（frontend/src/app/admin/achievements/new/page.tsx）
frontend/src/app/admin/achievements/new/page.tsx を開き、画像アップロード（handleImageChange） と 実績登録（handleSubmit） の2箇所の fetch を書き換えます。
```
// 1つ目：画像アップロード部分
const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
const res = await fetch(`${baseUrl}/api/admin/upload`, { /* ... */ });

// 2つ目：実績登録（POST）部分
const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
const res = await fetch(`${baseUrl}/api/admin/achievements`, { /* ... */ });
```
🔄 フロントエンドのサーバーを再起動してテスト！
環境変数（.env.local）を新しく書き換えた場合、Next.jsがそれを読み込むために一度フロントエンドのサーバーを再起動する必要があります。

1. フロントエンドのターミナルで Ctrl + C を押してサーバーを止めます。
2. 再び npm run dev で起動します。
3. 再起動後、ブラウザでトップページ（http://localhost:3000）を開き、実績データがこれまで通り消えずにカード表示されていること、そして問い合わせフォームがエラーなく送信できることを確認してください。