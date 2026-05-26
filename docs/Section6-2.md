# 1日目：土台構築とDB接続（最重要）
環境構築、MySQL/Prismaの設定、Next.jsとExpressの疎通確認。

## Issue #2: DB（MySQL / Prisma）の導入とデータモデル定義

## 1. Prismaのインストールと初期化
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
💡 画像のDB保存について
要件である「画像データはDBで保持」をクリアするため、avatar カラムを Bytes?（MySQLのBLOB型） にしています。これで画像のバイナリデータを直接安全に保存できます。

4. マイグレーションの実行
スキーマ（設計図）ができたら、それをMySQLに反映させて実際のテーブルを作成します。
ターミナル（backend/）で以下のコマンドを実行してください。
```
npx prisma migrate dev --name init
```
このコマンドを実行すると、Prismaが自動的に portfolio_db というデータベースと3つのテーブル（Profile, Achievement, Skill）をMySQL内に作成してくれます。さらに、TypeScriptでデータベースを安全に操作するための型定義（Prisma Client）も自動生成されます。

ターミナルに Your database is now in sync with your schema. と表示されれば成功です！

## 1. Dockerコンテナの作成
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
```
docker compose up -d
```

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

## Issue #2 の最終ステップ：シードデータ（初期データ）の投入
DBが空っぽのままだとフロントエンドに表示するデータがなくて開発がしにくいため、テスト用の初期データをDBに自動で叩き込むスクリプト（シードスクリプト）を作ります。

1. シード用スクリプトの作成
backend/prisma/ ディレクトリの中に、新しく seed.ts という名前のファイルを作成してください。
（パス：backend/prisma/seed.ts）

中身に以下のコードをそのまま貼り付けます。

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

