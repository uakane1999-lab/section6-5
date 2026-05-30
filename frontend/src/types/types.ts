// 📁 src/types/portfolio.ts （新しく作るファイル）

export interface Profile {
  id: number;
  name: string;
  title: string;
  bio: string;
  imageUrl: string | null;
}

export interface Achievement {
  id: number;
  title: string;
  description: string;
  imageUrl: string | null;
  techStack: string | null;
  url: string | null;
}

export interface Skill {
  id: number;
  name: string;
  level: number;
  category: string;
}

// 2. ★新設：フォームで扱うデータの型
// Skillから id 以外を抽出した型を「Omit」を使ってスマートに作ります
export type SkillFormData = Omit<Skill, 'id'>;
