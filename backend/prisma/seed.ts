// backend/prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('シードデータの投入を開始します...');

  // 1. 既存データの削除（重複登録を防ぐため）
  await prisma.profile.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.skill.deleteMany();

  // 2. プロフィールの初期データ作成
  // ※ 画像データ(avatar)は最初は null にしておきます
  const profile = await prisma.profile.create({
    data: {
      name: '山田 太郎',
      bio: 'TypeScriptとNext.jsが大好きなフルスタックエンジニアです。モダンなWebアプリケーション開発が得意です。',
      avatar: null, 
    },
  });
  console.log('プロフィールデータを作成しました:', profile.name);

  // 3. 実績の初期データ作成
  const achievement1 = await prisma.achievement.create({
    data: {
      title: 'ECサイトのリニューアルプロジェクト',
      description: 'Next.js (App Router) を用いてフロントエンドを刷新し、表示速度を50%改善しました。',
      url: 'https://example.com/project-ec',
      techStack: "Next.js, TypeScript, Node.js", // 👈 🔥この行を追記！
    },
  });
  const achievement2 = await prisma.achievement.create({
    data: {
      title: '社内管理ツールのExpress移行',
      description: 'レガシーなシステムをExpress.js + Prisma + MySQLの構成に移行し、メンテナンス性を向上させました。',
      url: null,
      techStack: "Next.js, TypeScript, Node.js", // 👈 🔥この行を追記！
    },
  });
  console.log(`実績データを2件作成しました`);

  // 4. スキルの初期データ作成
  const skills = [
    { name: 'TypeScript', level: 5 },
    { name: 'Next.js', level: 4 },
    { name: 'Express.js', level: 4 },
    { name: 'MySQL', level: 3 },
  ];

  for (const skill of skills) {
    await prisma.skill.create({ data: skill });
  }
  console.log(`${skills.length}個のスキルデータを作成しました`);

  console.log('すべてのシードデータの投入が完了しました！');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });