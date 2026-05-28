// backend/src/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import * as admin from 'firebase-admin';
import path from 'path';
import fs from 'fs'; // 👈 ファイルを読み込むために追記

// Firebase Admin SDKの初期化
const configPath =
  process.env.FIREBASE_CONFIG_PATH || 'firebase-service-account.json';
const serviceAccountPath = path.isAbsolute(configPath)
  ? configPath
  : path.join(process.cwd(), configPath);

if (admin.apps.length === 0) {
  try {
    // 💡 指摘対応：JSONファイルを同期的に読み込んでオブジェクトに変換する
    const serviceAccount = JSON.parse(
      fs.readFileSync(serviceAccountPath, 'utf8')
    );

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log('📦 Firebase Admin SDK initialized successfully.');
  } catch (error) {
    console.error('❌ Failed to initialize Firebase Admin SDK:', error);
  }
}

// Request型を拡張して、認証されたユーザー情報を入れられるようにする
export interface AuthenticatedRequest extends Request {
  user?: admin.auth.DecodedIdToken;
}

// 認証チェックを行うミドルウェア関数
export const checkAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  // ヘッダーから 'Authorization: Bearer <TOKEN>' を取得
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(404).json({ error: 'Not Found' }); // 👈 404 に変更
    return;
  }

  const token = authHeader.split('Bearer ')[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('❌ Token verification failed:', error);
    // 2. トークンが不正な場合（403の代わりに404を返す）
    res.status(404).json({ error: 'Not Found' }); // 👈 404 に変更
    return;
  }
};
