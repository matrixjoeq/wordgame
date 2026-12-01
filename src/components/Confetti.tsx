import { useMemo } from 'react';

const COLORS = ['#ffc93c', '#ff8fa3', '#7cc576', '#8fb6e8', '#f29a4a', '#b49ad6'];

export function Confetti({ count = 28 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.3,
        dur: 0.9 + Math.random() * 0.8,
        color: COLORS[i % COLORS.length],
        rot: Math.random() * 360,
        round: Math.random() > 0.5,
      })),
    [count],
  );
  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            left: `${p.left}%`,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
            transform: `rotate(${p.rot}deg)`,
            borderRadius: p.round ? '50%' : '2px',
          }}
        />
      ))}
    </div>
  );
}
