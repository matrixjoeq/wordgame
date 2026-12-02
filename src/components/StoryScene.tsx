import { DinoG, MASCOT } from '../art/Dino';

const SKY: Record<number, [string, string]> = {
  1: ['#c8ecff', '#eaf7d8'],
  2: ['#cdeccf', '#f4f9e6'],
  3: ['#ffd7b0', '#fff1dc'],
  4: ['#d3eaff', '#f5fbff'],
  5: ['#3f3b7c', '#8a7fc6'],
};
const GROUND: Record<number, string> = { 1: '#9fd27f', 2: '#7cbf6a', 3: '#d9a46b', 4: '#e8f3fb', 5: '#6aa35a' };

// A few props hinting at what the level is about.
const PROPS: Record<number, string[]> = {
  1: ['🦖', '🥚', '🖐️'],
  2: ['⛰️', '🌲', '💧'],
  3: ['☀️', '🌙', '☁️'],
  4: ['🏠', '👨‍👩‍👦', '💛'],
  5: ['⚽', '👂', '🦷'],
  6: ['🌧️', '🌸', '🐦'],
  7: ['❄️', '🐟', '🐚'],
  8: ['🪽', '🪨', '👀'],
  9: ['🐴', '🐑', '⭐'],
  10: ['🥚', '🦕', '🖐️'],
};

/** Opening picture for a level's story page: the mascot on its island with a few themed props. */
export function StoryScene({ levelId, islandId, islandEmoji }: { levelId: number; islandId: number; islandEmoji: string }) {
  const [top, bottom] = SKY[islandId] ?? SKY[1];
  const props = PROPS[levelId] ?? [];
  return (
    <svg viewBox="0 0 400 260" className="story-scene" role="img" aria-label="关卡故事">
      <defs>
        <linearGradient id={`story-sky-${islandId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#story-sky-${islandId})`} />
      {islandId === 5 && [30, 90, 150, 250, 330, 370].map((x, i) => <circle key={x} cx={x} cy={20 + ((i * 37) % 60)} r={2.2} fill="#fff8c8" />)}
      <ellipse cx="200" cy="262" rx="260" ry="62" fill={GROUND[islandId] ?? GROUND[1]} />
      <text x="330" y="88" fontSize="64" textAnchor="middle">{islandEmoji}</text>
      {props.map((p, i) => (
        <text key={i} x={70 + i * 62} y={i === 1 ? 70 : 96} fontSize="36" textAnchor="middle" className="story-prop" style={{ animationDelay: `${i * 0.4}s` }}>
          {p}
        </text>
      ))}
      <g className="story-mascot">
        <DinoG look={MASCOT} x={200} y={196} scale={0.62} />
      </g>
    </svg>
  );
}
