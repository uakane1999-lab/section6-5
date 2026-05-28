# 2日目：Firebase認証と管理画面ブロック
Firebase Authの導入、Next.js側での認証状態による404制御、認証付きAPIのモック化。

## Issue #3: Firebase Authenticationの導入と管理画面のアクセス制限（404化）
## 手順
1. Firebaseコンソール設定
プロジェクト作成、Email/Password認証の有効化、ローカル用の設定値取得

2. フロントエンドへのFirebase SDK導入
Firebase初期化ロジックの作成（この時点では環境変数はプレースホルダーでも可、4日目に厳格化）

3. ログインページの作成
メール・パスワードによる管理者ログイン画面の実装

4. 未認証ユーザーの404制御（要件：GitHub/Notion風）
Next.jsのMiddlewareまたは layout.tsx / page.tsx 内で、認証状態をチェック  
未認証の場合、リダイレクトではなく notFound() 関数を呼び出して強制的にHTTP 404を応答させる

## ステップ1：Firebase コンソールでの準備

1. まずは、Firebaseの管理画面（ブラウザ）でプロジェクトを立ち上げ、認証機能を有効にします。
Firebase コンソールにアクセスする
Firebase Console に Google アカウントでログインします。

2. プロジェクトの作成
「プロジェクトを追加」をクリックします。
プロジェクト名（例: portfolio-app など）を入力して進みます。
Google アナリティクスは、今回のポートフォリオでは一旦「無効」にしてしまって大丈夫です（作成が早く終わります）。

3. Authentication（認証機能）の有効化
プロジェクトのダッシュボードが開いたら、左メニューの 「Build（構築）」 > 「Authentication」 を選択します。
「始める」ボタンをクリックします。
「ログイン プロバイダ」 の一覧から、今回は一番シンプルな 「メール / パスワード」 を選択し、ステータスを「有効」にして保存します。

3. 管理者のテストユーザーを作成しておく
Authentication 画面の「Users」タブを開きます。
「ユーザーを追加」をクリックし、あなたがログインで使うためのテスト用の 「メールアドレス」と「パスワード」 を決めて登録します。（これは後ほどログイン画面のテストで使います）。

## ステップ2：Firebaseのコンフィグ（鍵）を取得する

1. マイアプリに「Webアプリ」を追加する
Firebaseコンソールの左メニュー最上部にある 「プロジェクトの概要」（家のマーク）をクリックしてトップ画面に戻ります。
画面中央にある ＜/＞（Web）のアイコン をクリックします。

2. アプリの登録
アプリのニックネームを入力する画面になるので、分かりやすく portfolio-frontend などと入力します。
「Firebase Hostingの設定」のチェックは外したままで大丈夫です。
「アプリを登録」 ボタンをクリックします。

3. 設定情報のコピー
画面に const firebaseConfig = { ... }; という黒いコードブロックが表示されます。
その中にある以下の項目（鍵）の値を、メモ帳などに控えるか、画面を開いたままにしてください。

- apiKey
- authDomain
- projectId
- storageBucket
- messagingSenderId
- appId

## ステップ3：Next.jsに環境変数（.env.local）を設定する
1. VS Codeを開き、frontend/ ディレクトリの直下（src/ や package.json と同じ階層）に、.env.local という名前のファイルを新しく作成してください。

2. 作成した .env.local の中に、以下のように先ほど取得した値を貼り付けます。
```
# frontend/.env.local

NEXT_PUBLIC_FIREBASE_API_KEY="あなたの apiKey"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="あなたの authDomain"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="あなたの projectId"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="あなたの storageBucket"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="あなたの messagingSenderId"
NEXT_PUBLIC_FIREBASE_APP_ID="あなたの appId"
```
なぜ NEXT_PUBLIC_ をつけるの？  
Next.jsでは、頭に NEXT_PUBLIC_ をつけた環境変数だけが、ブラウザ（フロントエンドのJavaScript）側から安全に読み込めるようになるルールがあるためです。

## ステップ4：Firebase SDKのインストール
Next.js側でFirebaseの機能を使えるようにするため、パッケージをインストールします。
frontend/ ディレクトリのターミナルで、以下のコマンドを実行してください。
`npm install firebase`

## ステップ5：Firebase初期化ファイルの作成
最後に、環境変数を使ってFirebaseを立ち上げるコードを書きます。
frontend/src/ の中に lib/ というフォルダを作り、その中に firebase.ts を作成してください。
（パス：frontend/src/lib/firebase.ts）
中身に以下のコードを貼り付けます。
```
// frontend/src/lib/firebase.ts
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// サーバーサイドでの二重初期化を防ぐための記述
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// 認証機能（Auth）をエクスポート
export const auth = getAuth(app);
```

## ステップ6：ログイン画面（/login）の作成
環境変数とSDKの準備が整ったので、実際にメールアドレスとパスワードを入力してログインする「ログイン画面」をNext.jsで作っていきましょう。
Next.js（App Router）のルールに従って、新しくフォルダとファイルを作成します

1. ログインページの作成
frontend/src/app/login/page.tsx というファイルを新しく作成してください。（login フォルダがない場合は作ってください）

中身に以下のコードを貼り付けます。Tailwind CSSを使って、シンプルで綺麗なログインフォームに仕上げています。 
```
// frontend/src/app/login/page.tsx
'use client';

import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(false);

    try {
      setLoading(true);
      // Firebase Authenticationでログイン実行
      await signInWithEmailAndPassword(auth, email, password);
      // ログイン成功したら管理画面のトップ（/admin）へリダイレクト
      router.push('/admin');
    } catch (err: unknown) {
            console.error(err);
            // エラーがオブジェクトであり、messageプロパティを持っているか安全にチェック
            if (err instanceof Error) {
                console.error(err.message);
            }
            setError('ログインに失敗しました。メールアドレスまたはパスワードが違います。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md space-y-8 rounded-lg bg-white p-8 shadow-md">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">
            管理者ログイン
          </h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          {error && (
            <div className="rounded bg-red-50 p-3 text-sm text-red-500">
              {error}
            </div>
          )}
          <div className="space-y-4 rounded-md shadow-sm">
            <div>
              <label className="block text-sm font-medium text-gray-700">メールアドレス</label>
              <input
                type="email"
                required
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">パスワード</label>
              <input
                type="password"
                required
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-indigo-400"
            >
              {loading ? 'ログイン中...' : 'ログイン'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
```
動作確認してみよう！
ファイルを保存したら、フロントエンドのサーバーが動いている状態で、ブラウザから以下のURLを開いてみてください。

👉 http://localhost:3000/login

先ほどFirebaseコンソールで手動登録した「メールアドレス」と「パスワード」を入力してログインボタンを押してみましょう。

現時点ではまだ /admin ページを作っていない（または制限をかけていない）ため、ログインが成功するとURLが /admin に切り替わり、Next.jsの標準の404画面（またはエラー）になるはずです。

## ステップ7：未ログインユーザーを弾く「管理画面（/admin）」の作成
次は、ログインに成功した人だけが見られる管理画面を作ります。
今回は「未ログインユーザーがアクセスしたら404ページにする（存在しないように見せる）」というアクセス制限（ガード）をかけます。

1. 管理画面のレイアウトを作成する
管理画面専用の共通レイアウトを作ります。ここで「ログイン状態のチェック」を一括で行うことで、今後 /admin/achievements や /admin/profile などのページを増やしても、自動的にすべて保護されるようになります。

frontend/src/app/admin/layout.tsx というファイルを新しく作成してください。（admin フォルダがない場合は作ってください）

中身に以下のコードを貼り付けます。
```
// frontend/src/app/admin/layout.tsx
'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { NotFoundError } from 'next/dist/shared/lib/utils'; // Next.jsの標準404を呼ぶため

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Firebaseで現在のログイン状態を監視
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 読み込み中は簡易的なローディングを表示
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">認証状態を確認中...</p>
      </div>
    );
  }

  // 🔥 未ログインの場合は、画面を表示せずにNext.jsの404エラー画面を強制的に出す
  if (!isAuthenticated) {
    // 存在しないページにアクセスした時と同じ挙動（404）にする
    throw new Error('NEXT_NOT_FOUND'); 
  }

  // ログアウト処理
  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* 簡易的な管理画面ヘッダー */}
      <header className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-lg font-bold text-gray-900">ポートフォリオ管理画面</h1>
          <button
            onClick={handleLogout}
            className="rounded bg-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-300"
          >
            ログアウト
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
```
2. 管理画面のトップページを作成する
レイアウトの中に表示される、実際の管理画面の中身を作ります。

frontend/src/app/admin/page.tsx を新しく作成し、以下のコードを貼り付けます。
```
// frontend/src/app/admin/page.tsx
'use client';

export default function AdminPage() {
  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">ダッシュボード</h2>
      <p className="text-gray-600">
        ログインに成功した管理者だけがこの画面を見ることができます。
        ここではプロフィールの編集や実績の管理を行う予定です！
      </p>
    </div>
  );
}
```
運命のテスト！ブラウザで動かしてみよう
1. わざとログインせずにアクセスする
ブラウザで http://localhost:3000/admin を直接開いてみてください。
👉 ログインしていないため、Next.js標準の 「404 | This page could not be found.」 という画面が表示されれば大成功です！（URLは存在するのに、未ログインの人には隠蔽できている状態です）

2. ログイン画面からアクセスする
http://localhost:3000/login を開き、Firebaseに登録したアドレスとパスワードでログインします。
👉 ログイン成功後、自動で /admin にジャンプし、今度は404にならずに「ダッシュボード」の白い画面が表示されれば大成功です！

## ステップ8:バックエンド（Express）の設定手順
バックエンドでFirebaseの身分証明書を検証するために、firebase-admin（管理用SDK） を導入します。

1. firebase-admin のインストール
新しくターミナルを開くか切り替えて、backend/ ディレクトリ に移動し、以下のコマンドを実行します。
```
cd backend
npm install firebase-admin
```

2. Firebase から「秘密鍵（サービスアカウント）」をダウンロードする
バックエンドは、あなた専用の最高権限（サービスアカウント）を使ってFirebaseと裏側で通信します。そのための秘密鍵ファイルをダウンロードします。
    1. ブラウザで Firebase コンソール を開きます。
    2. 左上の歯車マーク（設定） ➔ 「プロジェクトの設定」 をクリックします。
    3. タブメニューから 「サービス アカウント」 を選択します。
    4. 画面中央にある青いボタン 「新しい秘密鍵の生成」 をクリックします。
    5. ポップアップが出るので「鍵を生成」を押すと、JSONファイル（例: portfolio-app-firebase-adminsdk-xxxx.json）が手元のPCにダウンロードされます。

3. 秘密鍵をバックエンドに配置し、.env に登録する
    1. ダウンロードしたJSONファイルを、backend/ ディレクトリの直下（src/ や .env と同じ階層）に移動させます。
    2. ファイル名が長くて扱いづらいため、シンプルに firebase-service-account.json にリネーム（名前変更）してください。
    3. 【⚠️超重要】 この秘密鍵は絶対にGitHubにアップロードしてはいけません！安全のために、backend/.gitignore を開き、末尾に以下を追記して保存してください。
        ```
        # Firebase Service Account
        firebase-service-account.json
        ```
    4. 続いて、backend/.env を開き、この秘密鍵のパスを指定する環境変数を追記します。
        ```
        # backend/.env (既存のDATABASE_URLの下に追記)
        FIREBASE_CONFIG_PATH="firebase-service-account.json"
        ```
4. 認証チェック用ミドルウェア（防御壁）の作成
Express側で「リクエストに正しい身分証明書がついているか」を自動でチェックする関数（ミドルウェア）を作ります。
backend/src/ の中に middleware/ というフォルダを作り、その中に auth.ts を作成してください。
（404エラーも実装）
中身に以下のコードを貼り付けます。
```
// backend/src/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import * as admin from 'firebase-admin';
import path from 'path';
import fs from 'fs'; // 👈 ファイルを読み込むために追記

// Firebase Admin SDKの初期化
const configPath =
  process.env.FIREBASE_CONFIG_PATH || 'firebase-service-account.json';
const serviceAccountPath = path.isAbsolute(configPath)
  ? configPath
  : path.join(process.cwd(), configPath);

if (admin.apps.length === 0) {
  try {
    // 💡 指摘対応：JSONファイルを同期的に読み込んでオブジェクトに変換する
    const serviceAccount = JSON.parse(
      fs.readFileSync(serviceAccountPath, 'utf8')
    );

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log('📦 Firebase Admin SDK initialized successfully.');
  } catch (error) {
    console.error('❌ Failed to initialize Firebase Admin SDK:', error);
  }
}

// Request型を拡張して、認証されたユーザー情報を入れられるようにする
export interface AuthenticatedRequest extends Request {
  user?: admin.auth.DecodedIdToken;
}

// 認証チェックを行うミドルウェア関数
export const checkAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  // ヘッダーから 'Authorization: Bearer <TOKEN>' を取得
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(404).json({ error: 'Not Found' }); // 👈 404 に変更
    return;
  }

  const token = authHeader.split('Bearer ')[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('❌ Token verification failed:', error);
    // 2. トークンが不正な場合（403の代わりに404を返す）
    res.status(404).json({ error: 'Not Found' }); // 👈 404 に変更
    return;
  }
};

```
5. 試しにテスト用APIを作って防御してみる
最後に、作ったミドルウェアを使って「ログインしている人しか叩けないAPI」を1つ実験用に配置してみます。

backend/src/index.ts を開き、以下のように checkAuth をインポートして、テスト用のルーティングを追加してください。
```
// backend/src/index.ts
import express from 'express';
import cors from 'cors';
import { checkAuth, AuthenticatedRequest } from './middleware/auth'; // 👈 認証ミドルウェアをインポート

const app = express();
const PORT = 4000; // Next.js(3000)と被らないように4000番にします

// ミドルウェア設定
app.use(cors());
app.use(express.json());

// 疎通確認用のテストAPI（誰でもアクセス可能）
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Hello from Express (Backend)!' 
  });
});

// 🔒【新設】認証が必要なテストAPI（ログイン済みの管理者のみアクセス可能）
app.get('/api/admin/secure-test', checkAuth, (req: AuthenticatedRequest, res) => {
  // checkAuthを通過すると、req.userの中にFirebaseのユーザー情報が入っています
  res.json({
    message: '🔒 認証に成功しました！このデータは管理者しか見られません。',
    adminEmail: req.user?.email,
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
```
コピペした後の確認手順
1. バックエンドのサーバーを起動（または自動再起動を確認）
backend/ のターミナルで npm run dev を実行します。
ターミナルに以下のように2行表示されれば大成功です！
```
📦 Firebase Admin SDK initialized successfully.
Server is running on http://localhost:4000
```
2. ブラウザでロックがかかっているかテスト
ブラウザで http://localhost:4000/api/admin/secure-test を直接開きます。
画面に、
{"error":"Unauthorized: No token provided"}
と表示されれば、バックエンドの防御壁が完璧に機能しています！