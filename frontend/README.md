# Frontend

このディレクトリには、本プロジェクトのフロントエンドアプリケーションを配置する。

## 技術スタック

| 種別               | 採用技術                                         |
| ------------------ | ------------------------------------------------ |
| 言語               | TypeScript                                       |
| フレームワーク     | Next.js (App Router) / React                     |
| スタイリング       | Tailwind CSS                                     |
| 状態管理           | React Hooks (useState / useEffect) / Context API |
| 認証・セキュリティ | JWT + HttpOnly Cookie / 認証認可ミドルウェア制御 |
| Lint / Format      | ESLint / Prettier                                |

## 前提

- Node.js: `package.json` の `engines` に従う (Node.js 18+ 推奨)
- パッケージマネージャ: npm

## セットアップ

```
# 依存関係のインストール
npm install

# 環境変数ファイルの用意
# ※ .env.local を新規作成し、以下の設定を記述してください。
# NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

## 開発

```
npm run dev         # 開発サーバー起動 (http://localhost:3000)
npm run build       # 本番ビルドテスト
npm run start       # 本番ビルドのローカル起動
npm run lint        # ESLintによる構文スキャン
```

## ディレクトリ構成

```
frontend/
├── public/             # 音声ファイルおよび静的アセット
├── src/
│   ├── app/            # App Router（公開トップ、管理画面、ログイン）
│   │   ├── admin/
│   │   │   ├── page.tsx            # 管理画面ダッシュボード
│   │   │   ├── layout.tsx          # 管理画面専用の共通レイアウト（サイドバーなど）
│   │   │   ├── login/              # 管理者ログイン
│   │   │   ├── achievements/       # 実績管理 (CRUD)
│   │   │   ├── profile/            # プロフィール編集
│   │   │   └── skills/             # スキル管理
│   │   ├── layout.tsx              # 共通レイアウト
│   │   ├── page.tsx                # ポートフォリオ一般公開トップページ
│   │   └── globals.css             # Tailwind CSS & カスタムアニメーション
│   ├── components/                 # 再利用可能な共通 UI コンポーネント
│   │   ├── admin/                  # 管理画面専用のコンポーネント部屋
│   │   │   ├── AchievementForm.tsx # 実績用の入力フォーム
│   │   │   ├── AchievementList.tsx # 実績用の登録済み一覧
│   │   │   ├── SkillForm.tsx       # スキル用の入力フォーム
│   │   │   └── SkillList.tsx       # スキル用の登録済み一覧
│   │   ├── About.tsx               # アバウトセクション（自己紹介・プロフィール画像表示）
│   │   ├── ContactForm.tsx         # お問い合わせフォーム（送信状態管理・バリデーション内包）
│   │   ├── Footer.tsx              # 共通フッター（コピーライト表示）
│   │   ├── Hero.tsx                # ヒーローセクション（タイトル文字アニメーション等）
│   │   ├── Navigation.tsx          # 共通ナビゲーションバー（ヘッダーリンク）
│   │   ├── Skills.tsx              # スキルセクション（熟練度のグラフ描画とカテゴリ分類）
│   │   ├── SushiConveyor.tsx       # 遊び心として実装した「回るお寿司」ギミック
│   │   └── Works.tsx               # 実績一覧セクション（制作物のグリッドレイアウト表示）
│   ├── lib/                        # 外部サービス・サードパーティライブラリの仲介部屋
│   │   └── firebase.ts             # Firebase Authentication/Storageの初期化および接続設定
│   ├── types/                      # プロジェクト全体の「データの設計図」を管理する専用部屋
│   │   └── types.ts                # 各種インターフェース（Profile, Achievement, Skill型）定義
│   └── middleware.ts               # 未認証ユーザーから管理画面を404で隠蔽するミドルウェア
├── eslint.config.mjs               # ESLint設定ファイル (Flat Config / Prettier統合)
└── package.json                    # 依存関係・起動スクリプト管理
```

## コーディング規約

- フォーマットの遵守:
  コミット前には必ず npm run lint を実行し、ESLintの警告・エラーがないことを確認する。また、Prettierによるフォーマットを適用し、コード全体のインデントやスタイルを統一すること。

- コンポーネントのモジュール化:
  ヘッダーや回転ずしアニメーションのように、複数ページで使い回すパーツや、特定の関心事を持つUIは src/components/ 配下にカプセル化して独立させる。

- 型安全性の担保:
  TypeScriptのメリットを最大限活かすため、原則として any 型の使用は禁止。APIから取得するデータ（Achievements, Profile, Skills）は適切なインタフェース（Interface）を定義して型安全に扱う。

- useEffectの依存関係:
  useEffect を利用する際は依存関係配列（deps）を厳密に管理する。やむを得ず除外する場合は、意図せぬ無限ループを防いだ上で、静的解析コメント（// eslint-disable-next-line）で理由を明示する。
