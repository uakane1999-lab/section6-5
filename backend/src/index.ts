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