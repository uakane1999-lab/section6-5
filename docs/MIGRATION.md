# スキーマ変更のマイグレーション手順

## 変更内容

### Profile モデルに追加したフィールド
- `title` — 肩書き（例：フルスタックエンジニア）
- `imageUrl` — アバター画像の URL 文字列（旧 `avatar: Bytes` を補完）

### Skill モデルに追加したフィールド
- `category` — スキルカテゴリ（例：フロントエンド、バックエンド）

## 手順

```bash
cd Section5/backend

# マイグレーションを実行（既存DBがある場合）
npx prisma migrate dev --name add_profile_title_imageUrl_skill_category

# または初回の場合（Dockerコンテナ起動後）
npx prisma migrate dev --name init

# Prismaクライアントを再生成
npx prisma generate
```

## 注意事項

- `Profile.avatar`（Bytes型）は旧フィールドとして残してあります。
  新しい画像管理は `imageUrl`（String）で行います。
- `Skill.level` の意味を **1〜5段階** から **1〜100%** に変更しています。
  既存データがある場合は `level` 値を20倍にするなどの対応が必要です。

```sql
-- 既存のSkillデータのlevelを%換算する場合（オプション）
UPDATE `Skill` SET level = level * 20 WHERE level <= 5;
```
