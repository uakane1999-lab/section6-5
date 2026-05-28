# API 設計

本ドキュメントは、ポートフォリオサイトにおけるフロントエンド（Next.js）とバックエンド（Express）間の通信仕様、およびエンドポイントの概要を定義します。

## 1. 設計方針

- **スタイル**: REST API 準拠
- **認証方式**: JWT（JSON Web Token）
  - ログイン成功時、サーバー側でJWTを生成し、ブラウザの **HttpOnly / Secure Cookie** にセットします。
  - 以降の認可が必要なリクエストでは、`cookie-parser` ミドルウェアを通じて自動的にトークンが検証されます（フロントエンドでのトークン手動管理は不要）。
- **共通エラーレスポンス**:
  エラー発生時は、原則として以下の共通フォーマットと適切な HTTP ステータスコード（400, 401, 403, 404, 500）を返却します。

```json
{
  "message": "エラーの原因を示す具体的なメッセージ"
}
```
## エンドポイント一覧

| メソッド | パス | 概要 | 認証 | 備考 |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/login` | 管理者ログイン | 不要 | 認証成功時に Cookie に JWT をセット |
| **POST** | `/api/auth/logout` | 管理者ログアウト | 不要 | Cookie 内の JWT をクリア |
| **GET** | `/api/achievements` | 実績一覧の取得 | 不要 | 一般公開ページ用 |
| **POST** | `/api/achievements` | 実績の新規登録 | **必要** | `Multipart/form-data` (画像添付) |
| **PUT** | `/api/achievements/:id` | 実績の編集・更新 | **必要** | `Multipart/form-data` (画像変更可) |
| **DELETE** | `/api/achievements/:id` | 実績の削除 | **必要** | サーバー内の画像ファイルも自動削除 |
| **GET** | `/api/profile` | プロフィールの取得 | 不要 | 一般公開ページ用 |
| **PUT** | `/api/profile` | プロフィールの更新 | **必要** | 管理画面からの自己紹介文更新 |
| **GET** | `/api/skills` | スキル一覧の取得 | 不要 | 一般公開ページ用 |
| **PUT** | `/api/skills` | スキル習得率の更新 | **必要** | 管理画面からの一括・単体更新 |
| **POST** | `/api/contact` | お問い合わせメール送信 | 不要 | Nodemailerによる管理者宛てSMTP送信 |

## リクエスト/レスポンス例
① 管理者ログイン (POST /api/auth/login)
Request Body (application/json)
```
{
  "email": "admin@example.com",
  "password": "secure_password_here"
}
```
Response (200 OK)
※ レスポンスヘッダーに Set-Cookie: token=xxx; HttpOnly; が含まれます。
```
{
  "message": "Login successful"
}
```
② 実績の新規登録 (POST /api/achievements)
認証Cookieが必須。画像を含むためマルチパート形式で送信。

Request Body (multipart/form-data)
- title: "ポートフォリオサイト"
- description: "Node.jsを用いたフルスタックアプリケーションです。"
- techStack: "Next.js, Express, Prisma, MySQL"
- url: "https://example.com"
- image: [バイナリファイル (画像)]
Response (201 Created)
```
{
  "id": 1,
  "title": "ポートフォリオサイト",
  "description": "Node.jsを用いたフルスタックアプリケーションです。",
  "techStack": "Next.js, Express, Prisma, MySQL",
  "url": "[https://example.com](https://example.com)",
  "imageUrl": "/uploads/1716859999999-portfolio.png",
  "createdAt": "2026-05-27T07:00:00.000Z"
}
```
③ お問い合わせメール送信 (POST /api/contact)
Request Body (application/json)
```
{
  "name": "山田 太郎",
  "email": "yamada@example.com",
  "message": "お仕事のご相談で連絡いたしました。"
}
```
Response (200 OK)
```
{
  "message": "お問い合わせメールを送信しました。"
}
```
4. エラーレスポンス
認証エラー (401 Unauthorized)
ログイン情報が間違っている場合、または認証Cookieがない状態で保護されたAPIにアクセスした場合。
```
{
  "message": "Invalid credentials" 
}
```
(※ または "No token provided, authorization denied")

サーバー内部エラー (500 Internal Server Error)
データベース接続エラー、メール送信失敗、ファイル保存失敗など。
```
{
  "message": "Failed to send email"
}
```

5. 運用ルール・セキュリティ
- CORS（Cross-Origin Resource Sharing）設定:
フロントエンド（http://localhost:3000）からのリクエストのみを許可し、Cookieの相互送受信を行うために credentials: true をバックエンド側で強制します。

- ファイルアップロード制限 (Multer):
不適切な大容量ファイルによるサーバー負荷を防ぐため、実績画像アップロード時はファイルサイズ制限（例: 5MB以下）およびMIMEタイプ（JPEG/PNG等）のバリデーションを適用します。

- 環境によるエンドポイントの切り替え:
ローカル環境ではホストを http://localhost:4000 とし、本番環境への移行時はフロントエンドの環境変数 NEXT_PUBLIC_API_BASE_URL を本番サーバーのドメインへ切り替えることで、コードを書き換えることなくシームレスに運用します。