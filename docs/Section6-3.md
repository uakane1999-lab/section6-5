# 3日目：機能実装（トップページ・コンタクト・画像保存）
実績・スキル・プロフィールのCRUD処理、画像データのDB保存（BlobまたはBase64型など）、問い合わせフォーム。

# Issue #4: 管理画面のCRUD機能と画像アップロードの実装
## 手順
1. Express側：コンテンツ管理APIの実装
プロフィール、実績、スキルのGET / POST / PUT APIの作成
画像データ（バイナリまたはBase64）をリクエストから受け取り、DBに保存する処理

2. Next.js側：BFF（サーバー機能）の実装
App RouterのServer ActionsまたはRoute Handlersを作成し、ExpressのAPIへリクエストを中継する処理の実装（※認証トークンの検証もここで実施）

3. 管理画面UIの作成
実績・スキルの表示・追加・編集フォーム
プロフィール変更フォーム（画像ファイル選択 input type="file" を含む）

## ステップ1：バックエンドの実績CRUD APIを作成する
まずは、データベース（Prisma）に対してデータを抜き差しする、管理画面専用のAPIを追加します。すべて先ほど作った checkAuth ミドルウェアで保護します。
① backend/src/index.ts の書き換え
```
// backend/src/index.ts
import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { checkAuth, AuthenticatedRequest } from './middleware/auth';

const app = express();
const prisma = new PrismaClient();
const PORT = 4000;

app.use(cors());
app.use(express.json());

// --- 公開API（誰でも見られる：ポートフォリオのトップ用） ---
app.get('/api/achievements', async (req, res) => {
  try {
    const achievements = await prisma.achievement.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(achievements);
  } catch (error) {
    res.status(500).json({ error: '実績データの取得に失敗しました' });
  }
});

// --- 管理者専用API（要ログイン：checkAuthで保護） ---

// 1. 実績の新規登録 (Create)
app.post('/api/admin/achievements', checkAuth, async (req: AuthenticatedRequest, res) => {
  const { title, description, imageUrl, techStack, url } = req.body;
  try {
    const newAchievement = await prisma.achievement.create({
      data: { title, description, imageUrl, techStack, url },
    });
    res.status(201).json(newAchievement);
  } catch (error) {
    res.status(500).json({ error: '実績の登録に失敗しました' });
  }
});

// 2. 実績の更新 (Update)
app.put('/api/admin/achievements/:id', checkAuth, async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { title, description, imageUrl, techStack, url } = req.body;
  try {
    const updatedAchievement = await prisma.achievement.update({
      where: { id: Number(id) },
      data: { title, description, imageUrl, techStack, url },
    });
    res.json(updatedAchievement);
  } catch (error) {
    res.status(500).json({ error: '実績の更新に失敗しました' });
  }
});

// 3. 実績の削除 (Delete)
app.delete('/api/admin/achievements/:id', checkAuth, async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  try {
    await prisma.achievement.delete({
      where: { id: Number(id) },
    });
    res.json({ message: '実績を削除しました' });
  } catch (error) {
    res.status(500).json({ error: '実績の削除に失敗しました' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
```
バックエンドのAPIの土台が整いました！

ファイルを保存したら、サーバー（npm run dev）がエラーなく起動しているか確認してください。問題なければ、次はフロントエンド（Next.js）側でこれらのAPIを叩いて、画面上でデータを一覧表示・削除する処理を作っていきます。

## ステップ2：フロントエンドの実装
1. 管理画面のトップページを「実績一覧」に書き換える
以前作った仮のダッシュボード画面を、本物の「実績一覧 ＆ 制御用画面」に進化させます。
フロントエンドがバックエンドのAPIを叩く際、Firebaseから取得した「IDトークン（身分証明書）」をヘッダーに乗せて送るように実装するのがセキュリティ上の大きなポイントです。

frontend/src/app/admin/page.tsx の中身を、以下のコードで丸ごと上書きしてください。
```
// frontend/src/app/admin/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';
import Link from 'next/link';

// 実績データの型定義
interface Achievement {
  id: number;
  title: string;
  description: string;
  imageUrl: string | null;
  techStack: string;
  url: string | null;
}

export default function AdminPage() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 実績一覧をバックエンドから取得する関数
  const fetchAchievements = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/achievements');
      if (!res.ok) throw new Error('データの取得に失敗しました');
      const data = await res.json();
      setAchievements(data);
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievements();
  }, []);

  // 🗑️ 実績を削除する関数
  const handleDelete = async (id: number) => {
    if (!confirm('本当にこの実績を削除しますか？')) return;

    try {
      // 🔥 超重要: ログイン中のユーザーから最新のIDトークン（身分証明書）を取得
      const token = await auth.currentUser?.getIdToken();
      if (!token) {
        alert('認証トークンが取得できませんでした。再ログインしてください。');
        return;
      }

      // バックエンドの削除APIを叩く（ヘッダーにトークンを添付）
      const res = await fetch(`http://localhost:4000/api/admin/achievements/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`, // 👈 ここでバックエンドに証明書を送る！
        },
      });

      if (!res.ok) throw new Error('削除に失敗しました');

      // 削除が成功したら、画面の一覧から消す
      setAchievements(achievements.filter((item) => item.id !== id));
      alert('実績を削除しました');
    } catch (err: unknown) {
      if (err instanceof Error) alert(err.message);
    }
  };

  if (loading) return <p className="text-center text-gray-500">読み込み中...</p>;

  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800">実績（ポートフォリオ）管理</h2>
        {/* 新規作成画面（後で作ります）へのリンク */}
        <Link
          href="/admin/achievements/new"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          新規実績を追加
        </Link>
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {achievements.length === 0 ? (
        <p className="text-gray-500 text-center py-8">登録されている実績がありません。</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">画像</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">タイトル</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">技術スタック</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {achievements.map((item) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap px-6 py-4">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.title} className="h-12 w-20 object-cover rounded" />
                    ) : (
                      <div className="h-12 w-20 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-400">No Image</div>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-900">{item.title}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{item.techStack}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-red-600 hover:text-red-900 ml-4"
                    >
                      削除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
```
## ステップ3：フロントエンドの実装：新規登録フォーム
作成した frontend/src/app/admin/achievements/new/page.tsx に、以下のコードを丸ごとコピペしてください。
```
// frontend/src/app/admin/achievements/new/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import Link from 'next/link';

export default function NewAchievementPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // フォームの入力値を管理するステート
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    techStack: '',
    url: '',
    imageUrl: '', // 💡画像アップロードはステップ3で実装するため、まずは手動入力用の空文字
  });

  // 入力値が変更された時の処理
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // フォーム送信（登録）時の処理
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Firebaseから最新のIDトークン（身分証明書）を取得
      const token = await auth.currentUser?.getIdToken();
      if (!token) {
        throw new Error('認証トークンが取得できませんでした。再ログインしてください。');
      }

      // 2. バックエンドの登録APIへリクエストを送信
      const res = await fetch('http://localhost:4000/api/admin/achievements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`, // 👈 ここでバックエンドに証明書を送る！
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          techStack: formData.techStack,
          // URLや画像URLが空文字の場合は、データベース側には null として保存する
          url: formData.url || null,
          imageUrl: formData.imageUrl || null,
        }),
      });

      if (!res.ok) {
        throw new Error('実績の登録に失敗しました。');
      }

      alert('実績を登録しました！');
      // 3. 登録が成功したら、実績一覧画面へ戻る
      router.push('/admin');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-lg bg-white p-6 shadow">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800">新規実績の追加</h2>
        <Link href="/admin" className="text-sm font-medium text-gray-600 hover:text-gray-900">
          ← 一覧に戻る
        </Link>
      </div>

      {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">実績タイトル *</label>
          <input
            type="text"
            name="title"
            required
            value={formData.title}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-gray-900"
            placeholder="例: ポートフォリオサイト"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">説明文 *</label>
          <textarea
            name="description"
            required
            rows={4}
            value={formData.description}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-gray-900"
            placeholder="実績の詳細な説明や工夫した点を記入してください"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">技術スタック *</label>
          <input
            type="text"
            name="techStack"
            required
            value={formData.techStack}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-gray-900"
            placeholder="例: Next.js, Express, Prisma, PostgreSQL"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">公開URL (任意)</label>
          <input
            type="url"
            name="url"
            value={formData.url}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-gray-900"
            placeholder="https://example.com"
          />
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:bg-gray-400"
          >
            {loading ? '登録中...' : 'この内容で登録する'}
          </button>
        </div>
      </form>
    </div>
  );
}
```
👀 運命のテスト！データを登録してみよう
ファイルを保存したら、ブラウザで動かしてみましょう！

1. http://localhost:3000/admin（一覧画面）を開きます。
2. 右上の 「新規実績を追加」 ボタンをクリックします。
3. 今作ったフォーム画面（/admin/achievements/new）に綺麗に切り替われば成功です！
4. タイトル、説明文、技術スタックに適当な文字を入力して、「この内容で登録する」 を押してみます。
5. 「実績を登録しました！」とポップアップが出て、自動的に一覧画面（/admin）に戻り、今登録したデータがテーブルに1行追加されていれば、CRUD機能の「C（作成）」と「R（読み込み）」の連携が完全に大成功です！

## ステップ4：「画像アップロード機能（Multer）」
バックエンドへ multer のインストール
バックエンドのサーバーを動かしているターミナルで、一度 Ctrl + C を押してサーバーを止め、backend/ ディレクトリ で以下のコマンドを実行してください。
```
# 1. Multer本体と、TypeScript用の型定義パッケージを同時にインストールします
npm install multer
npm install -D @types/multer
```
1. 画像保存フォルダの作成
アップロードされた画像ファイルを置くためのフォルダをバックエンド内に作ります。
backend/ の直下に uploads という名前のフォルダを作成してください。
（パス：backend/uploads/）
2. バックエンド API の修正（Multerの組み込み）
続いて、backend/src/index.ts を書き換えます。
ファイルの一番上に multer と path をインポートし、アップロードを受け付ける専用のAPI（POST /api/admin/upload）を追加します。また、uploads フォルダの中身をブラウザからURLで叩けるようにする設定（静的配信）も追記します。

backend/src/index.ts の中身を、以下のコードで丸ごと上書き保存してください。
```
// backend/src/index.ts
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { PrismaClient } from '@prisma/client';
import { checkAuth, AuthenticatedRequest } from './middleware/auth';

const app = express();
const prisma = new PrismaClient();
const PORT = 4000;

app.use(cors());
app.use(express.json());

// 💡 追記：ブラウザから「http://localhost:4000/uploads/画像名」で直接アクセスできるようにする設定
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 📂 Multerの設定（画像の保存先とファイル名のルールを決める）
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // 先ほど作った uploads フォルダに保存
  },
  filename: (req, file, cb) => {
    // ファイル名が被らないように「現在の時間(タイムスタンプ)-元のファイル名」にする
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

// --- 公開API（誰でも見られる） ---
app.get('/api/achievements', async (req, res) => {
  try {
    const achievements = await prisma.achievement.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(achievements);
  } catch (error) {
    res.status(500).json({ error: '実績データの取得に失敗しました' });
  }
});

// --- 管理者専用API（要ログイン） ---

// 📸 🔥新規追記：画像アップロード用API
// フロントから画像ファイルを受け取り、保存して、そのアクセス用URLをフロントに返す
app.post('/api/admin/upload', checkAuth, upload.single('image'), (req: AuthenticatedRequest, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'ファイルがアップロードされませんでした' });
      return;
    }
    // ブラウザからアクセスするための完全なURLを組み立てる
    const imageUrl = `http://localhost:4000/uploads/${req.file.filename}`;
    res.json({ imageUrl });
  } catch (error) {
    console.error('❌ 画像アップロードエラー:', error);
    res.status(500).json({ error: '画像のアップロードに失敗しました' });
  }
});

// 1. 実績の新規登録 (Create)
app.post('/api/admin/achievements', checkAuth, async (req: AuthenticatedRequest, res) => {
  const { title, description, imageUrl, techStack, url } = req.body;
  try {
    const newAchievement = await prisma.achievement.create({
      data: { title, description, imageUrl, techStack, url },
    });
    res.status(201).json(newAchievement);
  } catch (error) {
    console.error('❌ 実績登録エラー詳細:', error);
    res.status(500).json({ error: '実績の登録に失敗しました' });
  }
});

// 2. 実績の更新 (Update)
app.put('/api/admin/achievements/:id', checkAuth, async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { title, description, imageUrl, techStack, url } = req.body;
  try {
    const updatedAchievement = await prisma.achievement.update({
      where: { id: Number(id) },
      data: { title, description, imageUrl, techStack, url },
    });
    res.json(updatedAchievement);
  } catch (error) {
    res.status(500).json({ error: '実績の更新に失敗しました' });
  }
});

// 3. 実績の削除 (Delete)
app.delete('/api/admin/achievements/:id', checkAuth, async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  try {
    await prisma.achievement.delete({
      where: { id: Number(id) },
    });
    res.json({ message: '実績を削除しました' });
  } catch (error) {
    res.status(500).json({ error: '実績の削除に失敗しました' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
```

## ステップ5：フロントエンドの実装：フォームの進化
frontend/src/app/admin/achievements/new/page.tsx を開き、中身を以下のコードで丸ごと上書きしてください。ファイル選択用の input タグと、アップロード中のプレビュー機能を追加しています。
```
// frontend/src/app/admin/achievements/new/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import Link from 'next/link';

export default function NewAchievementPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false); // 💡 画像アップロード中用のステート
  const [error, setError] = useState('');

  // フォームの入力値を管理するステート
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    techStack: '',
    url: '',
    imageUrl: '', // 📸 ここにバックエンドから返ってきた画像のURLが入ります
  });

  // 入力値が変更された時の処理
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 📸 🔥新規追記：画像が選択されたら自動でバックエンドにアップロードする関数
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');

    // マルチパートデータ（FormData）を作成してファイルを乗せる
    const data = new FormData();
    data.append('image', file);

    try {
      // Firebaseから最新のIDトークンを取得
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('認証トークンが取得できませんでした。');

      // 画像アップロード用APIを叩く
      const res = await fetch('http://localhost:4000/api/admin/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`, // 👈 認証ヘッダー
        },
        body: data, // 💡 JSONではなくFormDataをそのまま渡す
      });

      if (!res.ok) throw new Error('画像のアップロードに失敗しました。');

      const result = await res.json();
      // バックエンドから返ってきたURLをステートに保存
      setFormData((prev) => ({ ...prev, imageUrl: result.imageUrl }));
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  // フォーム送信（登録）時の処理
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('認証トークンが取得できませんでした。');

      const res = await fetch('http://localhost:4000/api/admin/achievements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          techStack: formData.techStack,
          url: formData.url || null,
          imageUrl: formData.imageUrl || null, // 💡 アップロード済みのURLを送信
        }),
      });

      if (!res.ok) throw new Error('実績の登録に失敗しました。');

      alert('実績を登録しました！');
      router.push('/admin');
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-lg bg-white p-6 shadow">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800">新規実績の追加</h2>
        <Link href="/admin" className="text-sm font-medium text-gray-600 hover:text-gray-900">
          ← 一覧に戻る
        </Link>
      </div>

      {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 📸 🔥新規追記：画像アップロードフィールド */}
        <div>
          <label className="block text-sm font-medium text-gray-700">アイキャッチ画像 (任意)</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 file:hover:bg-indigo-100"
          />
          {uploading && <p className="mt-1 text-xs text-indigo-600 animate-pulse">画像をアップロード中...</p>}
          
          {/* 画像アップロードが完了したらプレビューを表示 */}
          {formData.imageUrl && (
            <div className="mt-3">
              <p className="text-xs text-gray-500 mb-1">アップロード済みプレビュー:</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={formData.imageUrl} alt="Preview" className="h-32 w-48 object-cover rounded border" />
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">実績タイトル *</label>
          <input
            type="text"
            name="title"
            required
            value={formData.title}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-gray-900"
            placeholder="例: ポートフォリオサイト"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">説明文 *</label>
          <textarea
            name="description"
            required
            rows={4}
            value={formData.description}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-gray-900"
            placeholder="実績の詳細な説明"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">技術スタック *</label>
          <input
            type="text"
            name="techStack"
            required
            value={formData.techStack}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-gray-900"
            placeholder="例: Next.js, Express, Prisma"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">公開URL (任意)</label>
          <input
            type="url"
            name="url"
            value={formData.url}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm text-gray-900"
            placeholder="https://example.com"
          />
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={loading || uploading} // 💡 画像アップロード中もボタンを押せないようにロック
            className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:bg-gray-400"
          >
            {loading ? '登録中...' : 'この内容で登録する'}
          </button>
        </div>
      </form>
    </div>
  );
}
```
本番テスト！本物の画像をアップロードしてみよう
ファイルを保存したら、フロントとバックのサーバーが動いている状態で、画面をテストしてみましょう！

1. 新規登録画面（http://localhost:3000/admin/achievements/new）を開きます。
2. 一番上に追加された「アイキャッチ画像」の「ファイルを選択」から、PC内にある適当な画像（.png や .jpg など）を選択してみます。
3. 一瞬「画像をアップロード中...」と出たあと、選択した画像が画面にプレビュー表示されれば大成功です！
4. そのままタイトルなどを入力し、公開URLに https://... を入れて「登録する」ボタンを押します。
5. 一覧画面に戻った際、今アップロードした本物の画像が、テーブルの左側にサムネイルとして綺麗に表示されているはずです！
6. おまけに、バックエンドの backend/uploads/ フォルダの中を覗いてみてください。今アップロードした画像ファイルが、タイムスタンプ付きの名前で実際に保存されているのが確認できますよ。