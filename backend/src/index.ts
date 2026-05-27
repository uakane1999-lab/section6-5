// backend/src/index.ts
import express from 'express';
import nodemailer from 'nodemailer';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import { checkAuth, AuthenticatedRequest } from './middleware/auth';

const app = express();
const prisma = new PrismaClient();
const PORT = 4000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Multerの設定
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, 'uploads/'),
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// ============================================================
// 公開API（認証不要）
// ============================================================

// 実績一覧取得
app.get('/api/achievements', async (_req, res) => {
  try {
    const achievements = await prisma.achievement.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(achievements);
  } catch {
    res.status(500).json({ error: '実績データの取得に失敗しました' });
  }
});

// プロフィール取得（1件のみ想定）
app.get('/api/profile', async (_req, res) => {
  try {
    const profile = await prisma.profile.findFirst();
    res.json(profile);
  } catch {
    res.status(500).json({ error: 'プロフィールの取得に失敗しました' });
  }
});

// スキル一覧取得
app.get('/api/skills', async (_req, res) => {
  try {
    const skills = await prisma.skill.findMany({
      orderBy: { createdAt: 'asc' },
    });
    res.json(skills);
  } catch {
    res.status(500).json({ error: 'スキルデータの取得に失敗しました' });
  }
});

// 問い合わせ受付
// app.post('/api/contact', async (req, res) => {
//   const { name, email, subject, message } = req.body;
//   if (!name || !email || !message) {
//     res.status(400).json({ error: '名前、メールアドレス、内容は必須です。' });
//     return;
//   }
//   try {
//     console.log('====== 📬 新しい問い合わせ ======');
//     console.log(`名前: ${name} / メール: ${email}`);
//     console.log(`件名: ${subject || '（なし）'}`);
//     console.log(`内容: ${message}`);
//     res.status(200).json({ message: '問い合わせ内容を受け付けました。' });
//   } catch {
//     res.status(500).json({ error: 'サーバー側でエラーが発生しました。' });
//   }
// });

// 📬 問い合わせ受付API（本物のメール送信版）
app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !message) {
    res
      .status(400)
      .json({ error: '名前、メールアドレス、内容は必須項目です。' });
    return;
  }

  try {
    // 1. メールを送信するための「トランスポーター」を作成
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // 発行した16桁のアプリパスワード
      },
    });

    // 2. メールの内容（本文）を設定
    const mailOptions = {
      from: process.env.EMAIL_USER, // 送信元（あなたのアドレス）
      to: process.env.EMAIL_TO, // 送信先（あなたの通知用アドレス）
      subject: `【ポートフォリオ】新しいお問い合わせ: ${subject || '件名なし'}`,
      text: `
ポートフォリオサイトから新しいお問い合わせがありました。

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
■ お名前
${name}

■ メールアドレス
${email}

■ 件名
${subject || '（件名なし）'}

■ お問い合わせ内容
${message}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`,
    };

    // 3. 実際にメールを送信！
    await transporter.sendMail(mailOptions);

    console.log(`📬 メール送信成功! -> ${name}様より`);

    res.status(200).json({ message: '問い合わせ内容をメールで送信しました。' });
  } catch (error) {
    console.error('❌ メール送信エラー:', error);
    res.status(500).json({ error: 'メールの送信中にエラーが発生しました。' });
  }
});

// ============================================================
// 管理者専用API（要Firebase認証）
// ============================================================

// 画像アップロード
app.post(
  '/api/admin/upload',
  checkAuth,
  upload.single('image'),
  (req: AuthenticatedRequest, res) => {
    if (!req.file) {
      res.status(400).json({ error: 'ファイルがアップロードされませんでした' });
      return;
    }
    const imageUrl = `http://localhost:4000/uploads/${req.file.filename}`;
    res.json({ imageUrl });
  }
);

// --- 実績 CRUD ---
app.post(
  '/api/admin/achievements',
  checkAuth,
  async (req: AuthenticatedRequest, res) => {
    const { title, description, imageUrl, techStack, url } = req.body;
    try {
      const item = await prisma.achievement.create({
        data: { title, description, imageUrl, techStack, url },
      });
      res.status(201).json(item);
    } catch {
      res.status(500).json({ error: '実績の登録に失敗しました' });
    }
  }
);

app.put(
  '/api/admin/achievements/:id',
  checkAuth,
  async (req: AuthenticatedRequest, res) => {
    const { title, description, imageUrl, techStack, url } = req.body;
    try {
      const item = await prisma.achievement.update({
        where: { id: Number(req.params.id) },
        data: { title, description, imageUrl, techStack, url },
      });
      res.json(item);
    } catch {
      res.status(500).json({ error: '実績の更新に失敗しました' });
    }
  }
);

app.delete(
  '/api/admin/achievements/:id',
  checkAuth,
  async (req: AuthenticatedRequest, res) => {
    try {
      await prisma.achievement.delete({ where: { id: Number(req.params.id) } });
      res.json({ message: '実績を削除しました' });
    } catch {
      res.status(500).json({ error: '実績の削除に失敗しました' });
    }
  }
);

// --- プロフィール CRUD ---
app.post(
  '/api/admin/profile',
  checkAuth,
  async (req: AuthenticatedRequest, res) => {
    const { name, bio, title, imageUrl } = req.body;
    try {
      // プロフィールは1件のみ: 既存があれば更新、なければ作成
      const existing = await prisma.profile.findFirst();
      let profile;
      if (existing) {
        profile = await prisma.profile.update({
          where: { id: existing.id },
          data: { name, bio, title, imageUrl } as never,
        });
      } else {
        profile = await prisma.profile.create({
          data: { name, bio, title, imageUrl } as never,
        });
      }
      res.json(profile);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'プロフィールの保存に失敗しました' });
    }
  }
);

// --- スキル CRUD ---
app.post(
  '/api/admin/skills',
  checkAuth,
  async (req: AuthenticatedRequest, res) => {
    const { name, level, category } = req.body;
    try {
      const skill = await prisma.skill.create({
        data: { name, level: Number(level), category } as never,
      });
      res.status(201).json(skill);
    } catch {
      res.status(500).json({ error: 'スキルの登録に失敗しました' });
    }
  }
);

app.put(
  '/api/admin/skills/:id',
  checkAuth,
  async (req: AuthenticatedRequest, res) => {
    const { name, level, category } = req.body;
    try {
      const skill = await prisma.skill.update({
        where: { id: Number(req.params.id) },
        data: { name, level: Number(level), category } as never,
      });
      res.json(skill);
    } catch {
      res.status(500).json({ error: 'スキルの更新に失敗しました' });
    }
  }
);

app.delete(
  '/api/admin/skills/:id',
  checkAuth,
  async (req: AuthenticatedRequest, res) => {
    try {
      await prisma.skill.delete({ where: { id: Number(req.params.id) } });
      res.json({ message: 'スキルを削除しました' });
    } catch {
      res.status(500).json({ error: 'スキルの削除に失敗しました' });
    }
  }
);

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
