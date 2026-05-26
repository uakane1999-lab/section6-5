// backend/src/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import * as admin from 'firebase-admin';
import path from 'path';

// Firebase Admin SDKの初期化
const configPath = process.env.FIREBASE_CONFIG_PATH || 'firebase-service-account.json';
const serviceAccountPath = path.isAbsolute(configPath)
  ? configPath
  : path.join(process.cwd(), configPath);

if (admin.apps.length === 0) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccountPath),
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
    res.status(401).json({ error: 'Unauthorized: No token provided' });
    return;
  }

  const token = authHeader.split('Bearer ')[1];

  try {
    // Firebaseにトークンの検証を依頼
    const decodedToken = await admin.auth().verifyIdToken(token);
    // 正しければ、リクエストオブジェクトにユーザー情報を格納して次の処理へ
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('❌ Token verification failed:', error);
    res.status(403).json({ error: 'Forbidden: Invalid token' });
    return;
  }
};