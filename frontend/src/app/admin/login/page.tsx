// frontend/src/app/admin/login/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.replace('/admin');
    } catch {
      setError('メールアドレスまたはパスワードが正しくありません。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#ffffff] flex items-center justify-center px-6">
      {/* 背景グリッド */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(201,168,76,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,0.03) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <div className="relative w-full max-w-sm">
        {/* ヘッダー */}
        <div className="mb-12 text-center">
          <p className="font-display text-5xl font-light text-[#e94709] mb-2">
            Admin
          </p>
          <div className="gold-rule w-12 mx-auto mb-3" />
          <p className="label-sm text-[#3a3a3a]">Restricted Access</p>
        </div>

        {error && (
          <div className="mb-6 px-4 py-3 border border-red-900/30 bg-red-900/10 text-sm text-red-400 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="label-sm text-[#6b6460] block mb-3">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="input-dark"
            />
          </div>
          <div>
            <label className="label-sm text-[#6b6460] block mb-3">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-dark"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-gold w-full justify-center disabled:opacity-40"
          >
            {loading ? 'サインイン中...' : 'Sign In →'}
          </button>
        </form>
      </div>
    </div>
  );
}
