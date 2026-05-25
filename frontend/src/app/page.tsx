// frontend/src/app/page.tsx

// Expressからデータを取得する関数（Next.jsのサーバー側で実行されます）
async function getBackendData() {
  try {
    // バックエンドのURLを指定。
    // キャッシュを無効（no-store）にして、毎回最新のデータをExpressにリクエストします。
    const res = await fetch('http://localhost:4000/api/health', { cache: 'no-store' });
    
    if (!res.ok) {
      throw new Error('Failed to fetch data');
    }
    
    return res.json();
  } catch (error) {
    console.error(error);
    return { status: 'error', message: 'バックエンドとの通信に失敗しました' };
  }
}

export default async function Home() {
  // サーバーサイドでAPIを呼び出す
  const data = await getBackendData();

  return (
    <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>ポートフォリオ（開発中）</h1>
      <p>フロントエンド（Next.js）の起動に成功しました！</p>
      
      <div style={{ 
        marginTop: "2rem", 
        padding: "1rem", 
        border: "1px solid #ccc",
        backgroundColor: data.status === 'ok' ? '#e6f4ea' : '#fce8e6' 
      }}>
        <h2>バックエンド疎通ステータス</h2>
        {/* 💡 Expressから取得したメッセージをここに表示します */}
        <p><strong>ステータス:</strong> {data.status}</p>
        <p><strong>メッセージ:</strong> {data.message}</p>
      </div>
    </main>
  );
}