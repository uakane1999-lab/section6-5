// frontend/src/components/ContactForm.tsx
'use client';

import { useState } from 'react';

export default function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);
    try {
      const base =
        process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
      const res = await fetch(`${base}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error('送信に失敗しました。');
      setSuccess(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '送信に失敗しました。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border border-[#e94709] bg-white p-8 md:p-12">
      {success && (
        <div className="mb-8 px-4 py-3 border border-[#e94709] bg-[#e94709] text-xs text-white w-fit shadow-md">
          ✓ メッセージを受け付けました。ありがとうございます。
        </div>
      )}
      {error && (
        <div className="mb-8 px-4 py-3 border border-red-900/30 bg-red-900/10 text-sm text-red-400">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <label className="label-sm text-[#6b6460] block mb-3">
              お名前 *
            </label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="山田 太郎"
              className="input-dark"
            />
          </div>
          <div>
            <label className="label-sm text-[#6b6460] block mb-3">
              メールアドレス *
            </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
              className="input-dark"
            />
          </div>
        </div>

        <div>
          <label className="label-sm text-[#6b6460] block mb-3">件名</label>
          <input
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            placeholder="ご依頼・ご質問など"
            className="input-dark"
          />
        </div>

        <div>
          <label className="label-sm text-[#6b6460] block mb-3">
            お問い合わせ内容 *
          </label>
          <textarea
            name="message"
            required
            rows={6}
            value={formData.message}
            onChange={handleChange}
            placeholder="こちらにメッセージをご記入ください。"
            className="input-dark resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-gold w-full justify-center disabled:opacity-40"
        >
          {loading ? '送信中...' : 'Send Message →'}
        </button>
      </form>
    </div>
  );
}
