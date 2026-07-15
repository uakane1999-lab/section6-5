import ContactForm from '@/components/ContactForm';
// import SushiConveyor from '@/components/SushiConveyor';
import Navigation from '@/components/Navigation';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Works from '@/components/Works';
import Skills from '@/components/Skills';
import Footer from '@/components/Footer';
import { Profile, Achievement, Skill } from '@/types/types';

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

async function getData() {
  const safeFetch = async (url: string) => {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      return res.ok ? res.json() : null;
    } catch {
      console.warn(`[getData] fetch failed: ${url}`);
      return null;
    }
  };

  // Promise.all の中で、インポートした型定義が自動的に活きてきます
  const [achievements, profile, skills] = await Promise.all([
    safeFetch(`${BASE}/api/achievements`),
    safeFetch(`${BASE}/api/profile`),
    safeFetch(`${BASE}/api/skills`),
  ]);

  return {
    achievements: (achievements ?? []) as Achievement[],
    profile: profile as Profile | null,
    skills: skills as Skill[],
  };
}

export default async function Home() {
  const { achievements, profile, skills } = await getData();

  return (
    <div className="min-h-screen bg-white text-[#111]">
      <Navigation />

      <Hero profile={profile} />

      <About profile={profile} />

      <Works achievements={achievements} />

      <Skills skills={skills} />

      <ContactForm />

      {/* <SushiConveyor /> */}

      <Footer />
    </div>
  );
}
