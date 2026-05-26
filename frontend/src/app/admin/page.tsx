// frontend/src/app/admin/page.tsx
'use client';

export default function AdminPage() {
  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">ダッシュボード</h2>
      <p className="text-gray-600">
        ログインに成功した管理者だけがこの画面を見ることができます。
        ここではプロフィールの編集や実績の管理を行う予定です！
      </p>
    </div>
  );
}