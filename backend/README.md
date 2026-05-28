# Backend

このディレクトリには、本プロジェクトのバックエンドアプリケーションを配置する。

## 技術スタック

| 種別            | 採用技術 |
| --------------- | -------- |
| 言語            | TypeScript |
| フレームワーク  | Express.js |
| ORM             | Prisma |
| DB | MySQL (Docker Composeで起動) |
| 認証            | JWT (JSON Web Token) / cookie-parser |
| 画像管理        | Multer (ローカルサーバー内アップロードストレージ管理) |
| メール送信      | Nodemailer (SMTP認証経由) |
| Lint / Format   | ESLint / Prettier |

## 前提

- Node.js: `package.json` の `engines` に従う (Node.js 18+ 推奨)
- パッケージマネージャ: npm
- データベース:Docker / Docker Compose（DB のローカル起動用）

## セットアップ

```
# 依存関係のインストール
npm install

# 環境変数ファイルの用意
# ※ .env ファイルを新規作成し、以下の環境変数を設定してください。
# DATABASE_URL="mysql://root:rootpassword@localhost:3306/portfolio_db"
# JWT_SECRET="your_secure_jwt_secret_key"
# EMAIL_USER="your-gmail-address@gmail.com"
# EMAIL_PASS="your-gmail-app-password"

# データベースマイグレーションの実行（スキーマの適用）
npx prisma migrate dev
```

## 開発
```
npm run dev         # 開発サーバー起動（ts-node-devによるホットリロード: http://localhost:4000）
npm run format      # Prettierによるコード全体の自動整形
npm run lint        # ESLintによる構文・型安全性のスキャン
```

## ディレクトリ構成
```
backend/
├── src/
│   ├── index.ts        # エントリーポイント（ルーティング、APIロジック、メール配信、サーバー起動）
│   └── middleware/     # ミドルウェア層
│       └── auth.ts     # JWT認証およびHttpOnly Cookie検証ミドルウェア
├── prisma/             # データベース設定
│   ├── schema.prisma   # データベーススキーマ定義（Achievements, Profile, Skills, User）
│   └── migrations/     # データベースのマイグレーション履歴
├── uploads/            # Multer経由でアップロードされた実績のサムネイル画像保存先
├── eslint.config.mjs   # ESLint設定ファイル (Flat Config / Prettier統合)
├── .prettierrc         # Prettierのコード整形ルール
└── package.json        # 依存関係・環境スクリプト管理
```

## コーディング規約
- セキュリティの担保:
管理者専用のAPI（CRUDの登録・編集・削除など）には必ず auth ミドルウェアを挟み、ブラウザから送信される HttpOnly Cookie 内の JWT トークンを厳格に検証すること。

- 環境変数の秘匿:
データベースの接続情報（DATABASE_URL）やJWTの秘密鍵（JWT_SECRET）、メール送信用の認証情報（EMAIL_PASS）などの機密情報は絶対にソースコードに直接記述せず、必ず .env ファイルを介して process.env から安全に読み込むこと。また、.env 自体は Git の管理対象外（.gitignore）とすることを徹底する。

- 型安全性の徹底:
TypeScriptの特性を活かし、リクエストのペイロードやレスポンスオブジェクトには可能な限り型を適用する。ただし、サードパーティ製ライブラリの仕様上やむを得ない場合を除き、any 型の多用は避けること（※本環境では実用性を鑑み、一部設定を緩和済み）。

- 一貫したコードクオリティ:
保存・コミットの前には必ず npm run format を実行してPrettierによる整形を行い、さらに npm run lint を通して、コードベースが常にクリーンでエラーのない状態を維持すること。
