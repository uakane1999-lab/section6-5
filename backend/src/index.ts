// backend/src/index.ts
import express from 'express';
import cors from 'cors';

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

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});