// backend/src/index.ts
import express from 'express';
import cors from 'cors';
import { checkAuth, AuthenticatedRequest } from './middleware/auth'; // 👈 認証ミドルウェアをインポート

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