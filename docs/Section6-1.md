# 1日目：土台構築とDB接続（最重要）
環境構築、MySQL/Prismaの設定、Next.jsとExpressの疎通確認。

# Issue #1: リポジトリの初期化とバックエンド・フロントエンドの疎通確認

## フロントエンドのセットアップ

1. Next.jsのインストール
まず、作成した frontend ディレクトリの親（ルートディレクトリ）にいる場合は、frontend の中に移動するか、あるいは一度空にして create-next-app を実行します。すでに空の frontend/ フォルダがある場合は、一度そのフォルダを削除して以下のコマンドをルートで実行するのが一番スムーズです。

ルートディレクトリで以下のコマンドを実行してください：
```
npx create-next-app@latest frontend
```
```
✔ Would you like to use the recommended Next.js defaults? … No, customize settings
✔ Would you like to use TypeScript? … Yes  (必須要件)
✔ Would you like to use ESLint? … Yes
✔Would you like to use React Compiler? … No
✔ Would you like to use Tailwind CSS? … Yes / No (どちらでもOK。デザインが楽になるのでYesがおすすめ)
✔ Would you like to use `src/` directory? … Yes (推奨。コードが整理しやすくなります)
✔ Would you like to use App Router? (recommended) … Yes (必須要件)
✔ Would you like to customize the default import alias (@/*)? … Yes
✔ What import alias would you like configured? … @/* (そのままEnter)
✔Would you like to include AGENTS.md to guide coding agents to write up-to-date Next.js code? … No 
```
インストールが完了すると、frontend/ ディレクトリ内にNext.jsの必要なファイル群（src/app/ など）が一括で生成されます。

2. 疎通確認用の仮ページの作成
要件にある「Express（バックエンド）のサーバー機能からアクセスする」を見据えて、Next.jsのサーバーサイドでデータを取得して表示する簡単な仕組み（Server Component）を、トップページに作っておきます。

frontend/src/app/page.tsx の中身をすべて消して、以下のように書き換えてください。

```
// frontend/src/app/page.tsx

export default async function Home() {
  // 後ほどExpressからデータを取得する処理をここに書きます
  // 今回は疎通確認の準備として、まずは固定のテキストを表示
  const message = "フロントエンド（Next.js）の起動に成功しました！";

  return (
    <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>ポートフォリオ（開発中）</h1>
      <p>{message}</p>
      
      <div style={{ marginTop: "2rem", padding: "1rem", border: "1px solid #ccc" }}>
        <h2>バックエンド疎通ステータス</h2>
        <p>※ここにExpressからのメッセージが表示される予定です</p>
      </div>
    </main>
  );
}
```

3. フロントエンドの起動確認
設定が終わったら、Next.jsが正常に起動するか確認します。
frontend/ ディレクトリに移動して、開発サーバーを立ち上げてください。
```
cd frontend
npm run dev
```

ターミナルに Ready in ... や http://localhost:3000 と表示されたら、ブラウザで http://localhost:3000 にアクセスしてみてください。「フロントエンド（Next.js）の起動に成功しました！」と画面に表示されれば、フロント側のセットアップは完了です！

## バックエンドのセットアップ

1. backend ディレクトリの初期化とパッケージインストール
まずは backend/ ディレクトリに移動し、package.json の作成と、必要なパッケージ（ExpressやTypeScript関連）をインストールします。

以下のコマンドを順番に実行してください。

```
# 1. backendディレクトリに移動
cd backend

# 2. package.jsonを初期化
npm init -y

# 3. 必要なパッケージ（本番用）をインストール
npm install express cors

# 4. 開発用パッケージ（TypeScript関連）をインストール
npm install -D typescript @types/express @types/node @types/cors ts-node-dev
```
各パッケージの役割：
- cors: フロントエンド（Next.js）からのリクエストを許可するために必要です。
- ts-node-dev: コードを変更したら自動でExpressサーバーを再起動してくれる便利な開発ツールです。

2. TypeScriptの設定（tsconfig.json）
TypeScriptのコンパイルルールを決める設定ファイルを作成します。
backend/ ディレクトリの直下に tsconfig.json という名前でファイルを作成し、以下の内容を貼り付けてください。
```
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "rootDir": "./src",
    "outDir": "./dist"
  },
  "include": ["src/**/*"]
}
```
3. Expressのエントリーポイント（サーバー本体）作成
実際に動くサーバーのコードを書きます。
backend/ の中に src というフォルダを作り、その中に index.ts を作成してください。
（パス：backend/src/index.ts）

中身に以下のコードを貼り付けます。
```
// backend/src/index.ts
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 4000; // Next.js(3000)と被らないように4000番にします

// ミドルウェア設定
app.use(cors());
app.use(express.json());

// 疎通確認用のテストAPI
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Hello from Express (Backend)!' 
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
```

4. 起動スクリプトの追加
ts-node-dev を使って簡単にサーバーを起動できるように、backend/package.json を編集します。
"scripts" の項目を以下のように書き換えてください。

```
"scripts": {
  "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
  "build": "tsc",
  "start": "node dist/index.ts"
},
```

5. バックエンドの起動確認
設定が完了したら、backend/ ディレクトリで以下のコマンドを実行して起動してみましょう！
`npm run dev`
ターミナルに Server is running on http://localhost:4000 と表示されれば成功です！
ブラウザで http://localhost:4000/api/health にアクセスし、画面に以下のJSONが表示されるか確認してください。
```
{
  "status": "ok",
  "message": "Hello from Express (Backend)!"
}
```

## Next.jsからExpressのAPIを呼び出して画面に表示する（疎通確認）

1. Next.jsのページを書き換える
フロントエンド側のコードを修正して、起動中のExpress（http://localhost:4000/api/health）からメッセージを取得するようにします。

frontend/src/app/page.tsx を開き、中身を以下のように書き換えて保存してください。
```
// frontend/src/app/page.tsx

// Expressからデータを取得する関数（Next.jsのサーバー側で実行されます）
async function getBackendData() {
  try {
    // バックエンドのURLを指定。
    // キャッシュを無効（no-store）にして、毎回最新のデータをExpressにリクエストします。
    const res = await fetch('http://localhost:4000/api/health', { cache: 'no-store' });
    
    if (!res.ok) {
      throw new Error('Failed to fetch data');
    }
    
    return res.json();
  } catch (error) {
    console.error(error);
    return { status: 'error', message: 'バックエンドとの通信に失敗しました' };
  }
}

export default async function Home() {
  // サーバーサイドでAPIを呼び出す
  const data = await getBackendData();

  return (
    <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>ポートフォリオ（開発中）</h1>
      <p>フロントエンド（Next.js）の起動に成功しました！</p>
      
      <div style={{ 
        marginTop: "2rem", 
        padding: "1rem", 
        border: "1px solid #ccc",
        backgroundColor: data.status === 'ok' ? '#e6f4ea' : '#fce8e6' 
      }}>
        <h2>バックエンド疎通ステータス</h2>
        {/* 💡 Expressから取得したメッセージをここに表示します */}
        <p><strong>ステータス:</strong> {data.status}</p>
        <p><strong>メッセージ:</strong> {data.message}</p>
      </div>
    </main>
  );
}
```
2. 最終確認
バックエンド（backend/）が npm run dev で動いていることを確認します（ポート4000）。

フロントエンド（frontend/）も npm run dev で動かします（ポート3000）。

ブラウザで http://localhost:3000 にアクセスします。

画面の「バックエンド疎通ステータス」の枠内に、Hello from Express (Backend)! と緑色（または枠内）に表示されれば、Issue #1（疎通確認）のミッションはすべてクリアです！