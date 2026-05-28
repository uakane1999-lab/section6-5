# 1日目：土台構築とDB接続（最重要）
環境構築、MySQL/Prismaの設定、Next.jsとExpressの疎通確認。

# Issue #1: リポジトリの初期化とバックエンド・フロントエンドの疎通確認

## 手順
1. モノレポ（同一リポジトリ内に frontend/ と backend/ を配置）の構成作成
2. フロントエンド（Next.js）のセットアップ
TypeScript、App Router構成での初期化
3. バックエンド（Express）のセットアップ
TypeScript、ts-node-dev などの実行環境構築
4. 疎通確認
Next.jsのサーバー機能（Route Handlers等）を経由して、Expressの初期API（/api/healthなど）を叩き、フロントに表示できるか確認

## ステップ1：フロントエンドのセットアップ

1. Next.jsのインストール  
まず、作成した frontend ディレクトリの親（ルートディレクトリ）にいる場合は、frontend の中に移動するか、あるいは一度空にして create-next-app を実行します。すでに空の frontend/ フォルダがある場合は、一度そのフォルダを削除して以下のコマンドをルートで実行するのが一番スムーズです。

ルートディレクトリで以下のコマンドを実行してください：

`npx create-next-app@latest frontend`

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

`frontend/src/app/page.tsx` の中身をすべて消して、以下のように書き換えてください。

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

ターミナルに Ready in ... や http://localhost:3000 と表示されたら、ブラウザで http://localhost:3000 にアクセスしてみてください。  
「フロントエンド（Next.js）の起動に成功しました！」と画面に表示されれば、フロント側のセットアップは完了です！

## ステップ2：バックエンドのセットアップ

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

## ステップ3：Next.jsからExpressのAPIを呼び出して画面に表示する（疎通確認）

1. Next.jsのページを書き換える
フロントエンド側のコードを修正して、起動中のExpress（http://localhost:4000/api/health） からメッセージを取得するようにします。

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
バックエンド（backend/）が `npm run dev` で動いていることを確認します（ポート4000）。  
フロントエンド（frontend/）も npm run dev で動かします（ポート3000）。
ブラウザで http://localhost:3000 にアクセスします。

画面の「バックエンド疎通ステータス」の枠内に、Hello from Express (Backend)! と緑色（または枠内）に表示されれば、Issue #1（疎通確認）のミッションはすべてクリアです！

# Issue #2: DB（MySQL / Prisma）の導入とデータモデル定義
## 手順
1. Prisma初期化  
prisma init と schema.prisma の作成、MySQLへの接続設定
2. データモデル（Schema）の設計  
Profile（名前、自己紹介、画像データ）
Achievement（実績タイトル、説明、URL等）
Skill（スキル名、経験年数、習熟度等）
※画像はMySQLの BLOB 型や LONGBLOB（Prismaでは Bytes 型）、あるいはBase64文字列（String 型）として保持する設計にする。
3. マイグレーションの実行  
`prisma migrate dev` の実行
4. シードデータの作成  
開発用に初期データを数件投入するスクリプト（seed.ts）の作成

## ステップ1：Prismaのインストールと初期化
まずは backend/ ディレクトリに移動し、Prismaに必要なパッケージをインストールして初期化します。

ターミナル（backend/ 階層）で以下を実行してください。
```
# 1. Prismaのツールのインストール
npm install @prisma/client@6
npm install -D prisma@6

# 2. Prismaの初期化（使用するDBにMySQLを指定）
npx prisma init --datasource-provider mysql
```
初期化が成功すると、backend/ 内に以下の2つのファイルが自動生成されます。

- backend/prisma/schema.prisma （DBの設計図を書くファイル）
- backend/.env （MySQLへの接続情報を書くファイル）

2. データベース接続設定（.env）
新しくできた backend/.env を開き、あなたのローカルのMySQL環境に合わせて接続URL（DATABASE_URL）を書き換えます。
```
# backend/.env
# フォーマット: mysql://ユーザー名:パスワード@ホスト名:ポート番号/データベース名

DATABASE_URL="mysql://root:password@localhost:3306/portfolio_db"
```
- password やポート番号（デフォルトは 3306）は、ご自身のMySQL環境（Docker等）の設定に合わせて適宜書き換えてください。

- データベース名（末尾の /portfolio_db）は、まだMySQL側に存在していなくて大丈夫です（次の手順でPrismaが自動作成してくれます）。

3. データモデル（Schema）の設計
今回の要件である「プロフィール（画像付き）」「実績」「スキル」を保存するためのテーブル定義を行います。

backend/prisma/schema.prisma を開き、中身を以下のように書き換えてください。
```
// backend/prisma/schema.prisma

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// 1. プロフィール (画像データを含む)
model Profile {
  id        Int      @id @default(autoincrement())
  name      String
  bio       String   @db.Text
  // 画像データをDBで保持するため、MySQLのLONGBLOBにマッピングされるBytes型を使用
  avatar    Bytes?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

// 2. 実績
model Achievement {
  id          Int      @id @default(autoincrement())
  title       String
  description String   @db.Text
  url         String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

// 3. スキル
model Skill {
  id        Int      @id @default(autoincrement())
  name      String
  level     Int      // 例: 1〜5の5段階評価など
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```
画像のDB保存について  
要件である「画像データはDBで保持」をクリアするため、avatar カラムを Bytes?（MySQLのBLOB型） にしています。これで画像のバイナリデータを直接安全に保存できます。

4. マイグレーションの実行
スキーマ（設計図）ができたら、それをMySQLに反映させて実際のテーブルを作成します。
ターミナル（backend/）で以下のコマンドを実行してください。

`npx prisma migrate dev --name init`

このコマンドを実行すると、Prismaが自動的に portfolio_db というデータベースと3つのテーブル（Profile, Achievement, Skill）をMySQL内に作成してくれます。さらに、TypeScriptでデータベースを安全に操作するための型定義（Prisma Client）も自動生成されます。

ターミナルに Your database is now in sync with your schema. と表示されれば成功です！

## ステップ2： Dockerコンテナの作成　(順番が前後してるかも…)
1. docker-compose.yml の作成
プロジェクトのルートディレクトリ（Section6-5/ の直下、frontend や backend と並ぶ場所）に、docker-compose.yml という名前のファイルを新しく作成してください。

中身に以下の内容をそのまま貼り付けます。
```
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    container_name: portfolio-mysql
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: portfolio_db
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql

volumes:
  mysql_data:
```

2. コンテナの作成と起動
作成した docker-compose.yml がある場所（ルートディレクトリ）のターミナルで、以下のコマンドを実行します。

`docker compose up -d`

3. バックエンドの .env を修正する
コンテナの設定（パスワードとDB名）に合わせて、backend/.env の中身を以下のように書き換えて一致させます。接続エラーを防ぐために、ホスト名は 127.0.0.1 にしておきます。

```
# backend/.env
DATABASE_URL="mysql://root:rootpassword@127.0.0.1:3306/portfolio_db"
```
4. もう一度マイグレーションを実行！
これで「本物のMySQLの器（Docker）」がPC上で動き出しました！
改めて、backend/ ディレクトリのターミナル に移動して、Prismaのマイグレーションを叩いてみましょう。
```
cd backend
npx prisma migrate dev --name init
```
今度はエラーなく、portfolio_db の中にプロフィールや実績、スキルのテーブルがガシガシ作成されるはずです。

## ステップ3：シードデータ（初期データ）の投入
DBが空っぽのままだとフロントエンドに表示するデータがなくて開発がしにくいため、テスト用の初期データをDBに自動で叩き込むスクリプト（シードスクリプト）を作ります。

1. シード用スクリプトの作成
backend/prisma/ ディレクトリの中に、新しく seed.ts という名前のファイルを作成してください。  

```
// backend/prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('シードデータの投入を開始します...');

  // 1. 既存データの削除（重複登録を防ぐため）
  await prisma.profile.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.skill.deleteMany();

  // 2. プロフィールの初期データ作成
  // ※ 画像データ(avatar)は最初は null にしておきます
  const profile = await prisma.profile.create({
    data: {
      name: '山田 太郎',
      bio: 'TypeScriptとNext.jsが大好きなフルスタックエンジニアです。モダンなWebアプリケーション開発が得意です。',
      avatar: null, 
    },
  });
  console.log('プロフィールデータを作成しました:', profile.name);

  // 3. 実績の初期データ作成
  const achievement1 = await prisma.achievement.create({
    data: {
      title: 'ECサイトのリニューアルプロジェクト',
      description: 'Next.js (App Router) を用いてフロントエンドを刷新し、表示速度を50%改善しました。',
      url: 'https://example.com/project-ec',
    },
  });
  const achievement2 = await prisma.achievement.create({
    data: {
      title: '社内管理ツールのExpress移行',
      description: 'レガシーなシステムをExpress.js + Prisma + MySQLの構成に移行し、メンテナンス性を向上させました。',
      url: null,
    },
  });
  console.log(`実績データを2件作成しました`);

  // 4. スキルの初期データ作成
  const skills = [
    { name: 'TypeScript', level: 5 },
    { name: 'Next.js', level: 4 },
    { name: 'Express.js', level: 4 },
    { name: 'MySQL', level: 3 },
  ];

  for (const skill of skills) {
    await prisma.skill.create({ data: skill });
  }
  console.log(`${skills.length}個のスキルデータを作成しました`);

  console.log('すべてのシードデータの投入が完了しました！');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

2. package.json にシードのコマンドを登録する
Prismaに「これがシード用のスクリプトだよ」と教えてあげるために、backend/package.json を開いて、一番下（閉じカッコ {} の直前など）に以下の設定を追記してください。

```
"prisma": {
   "seed": "ts-node-dev --transpile-only prisma/seed.ts"
  }
```

3. シードスクリプトの実行
準備ができたら、backend/ のターミナルで以下のコマンドを実行してください。
```
npx prisma db seed
```

# 3つのサービスを起動する手順
1. 【まずはここから】Docker（MySQL）の起動
もしDockerコンテナを一度止めてしまっている場合は、プロジェクトのルートディレクトリ（Section6-5/ 直下）で以下を実行して起動します。
`docker compose up -d`

2. バックエンド（Express）の起動
新しくターミナルを開き、backend/ ディレクトリに移動して起動します。
```
cd backend
npm run dev
```
👉 Server is running on http://localhost:4000 と表示されればOKです。

3. フロントエンド（Next.js）の起動
さらにもう一つ新しくターミナルを開き、frontend/ ディレクトリに移動して起動します。
```
cd frontend
npm run dev
```
👉 Ready in ... や http://localhost:3000 と表示されればOKです。