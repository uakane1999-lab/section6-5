// frontend/src/components/SushiConveyor.tsx
'use client';

/* eslint-disable @next/next/no-img-element */

export default function SushiConveyor() {
  const playSound = () => {
    // 毎回新しいインスタンスを作ることで連打にも対応
    const audio = new Audio('/sounds/sushi.mp3');
    audio.volume = 0.6;
    audio.play().catch(() => {
      // ブラウザの自動再生ポリシーでブロックされた場合は無視
    });
  };

  return (
    <section className="relative overflow-hidden" style={{ height: '160px' }}>
      {/* レーン背景 */}
      {/* <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/sushi-lane.png')" }}
      />
      <div className="absolute inset-0 bg-white/30" /> */}

      {/* コンベア */}
      <div className="sushi-track absolute inset-0 flex items-center">
        <div className="sushi-reel">
          {['a', 'b', 'c', 'd'].map((set) =>
            [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <img
                key={`${set}${n}`}
                src={`/sushi/sushi${n}.png`}
                alt={`sushi${n}`}
                className="sushi-item cursor-pointer"
                onClick={playSound}
              />
            ))
          )}
        </div>
      </div>
    </section>
  );
}
