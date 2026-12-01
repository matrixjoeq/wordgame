import { useId, type ReactNode } from 'react';
import { DinoG, MASCOT, type DinoLook } from './Dino';

const GREEN: DinoLook = { body: 'biped', color: '#7cc576', belly: '#e6f5c9', accent: '#4f9a4a' };
const PINK_NECK: DinoLook = { body: 'longneck', color: '#d79bd0', belly: '#f8e6f4', accent: '#b56aae' };
const BLUE: DinoLook = { body: 'biped', color: '#8fb6e8', belly: '#e6f0ff', accent: '#5a86c8' };
const TEAL_FLY: DinoLook = { body: 'flyer', color: '#6fc2b4', belly: '#e2f7f2', accent: '#a8e0d6' };

const EMOJI_FONT = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';

function Frame({ children, sky = ['#bfe6ff', '#fdf6e3'], ground = '#a8d98a', night = false, width = 400, align = 'xMidYMid' }: { children: ReactNode; sky?: [string, string]; ground?: string | null; night?: boolean; width?: number; align?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox={`0 0 ${width} 260`} className="scene-svg" role="img" aria-hidden preserveAspectRatio={`${align} slice`}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? '#2c3e7a' : sky[0]} />
          <stop offset="1" stopColor={night ? '#7a6fb8' : sky[1]} />
        </linearGradient>
      </defs>
      <rect width={width} height="260" fill={`url(#${id}-sky)`} />
      {ground && (
        <g transform={`scale(${width / 400} 1)`}>
          <path d="M0 200 Q100 170 200 195 T400 185 V260 H0Z" fill={ground} opacity={0.75} />
          <path d="M0 220 Q120 200 240 222 T400 215 V260 H0Z" fill={ground} />
        </g>
      )}
      {children}
    </svg>
  );
}

export const Sun = ({ x, y, r = 30 }: { x: number; y: number; r?: number }) => (
  <g>
    <circle cx={x} cy={y} r={r * 1.5} fill="#ffe27a" opacity={0.35} />
    <circle cx={x} cy={y} r={r} fill="#ffc93c" />
  </g>
);

export const Cloud = ({ x, y, s = 1, fill = '#fff' }: { x: number; y: number; s?: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
    <ellipse cx={0} cy={0} rx={30} ry={16} />
    <ellipse cx={-22} cy={6} rx={20} ry={12} />
    <ellipse cx={24} cy={6} rx={22} ry={12} />
    <ellipse cx={4} cy={-10} rx={18} ry={14} />
  </g>
);

export const Tree = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-8} y={-10} width={16} height={50} rx={5} fill="#a0703f" />
    <path d="M-8 30 q-12 8 -20 8 M8 30 q12 8 20 8" stroke="#a0703f" strokeWidth={6} strokeLinecap="round" />
    <circle cx={0} cy={-30} r={34} fill="#5fae4f" />
    <circle cx={-24} cy={-16} r={22} fill="#6cbc5a" />
    <circle cx={24} cy={-16} r={22} fill="#6cbc5a" />
    <circle cx={-10} cy={-44} r={6} fill="#e8574f" />
    <circle cx={14} cy={-26} r={6} fill="#e8574f" />
  </g>
);

const Egg = ({ x, y, s = 1, c = '#f6e7c8', spot = '#d9b98a' }: { x: number; y: number; s?: number; c?: string; spot?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={14} ry={18} fill={c} />
    <circle cx={-4} cy={-6} r={3} fill={spot} />
    <circle cx={5} cy={4} r={2.5} fill={spot} />
  </g>
);

const Flower = ({ x, y, c = '#ff8fa3' }: { x: number; y: number; c?: string }) => (
  <g>
    <path d={`M${x} ${y} v12`} stroke="#4f9a4a" strokeWidth={2} />
    {[0, 72, 144, 216, 288].map((a) => (
      <circle key={a} cx={x + 4 * Math.cos((a * Math.PI) / 180)} cy={y + 4 * Math.sin((a * Math.PI) / 180)} r={3.4} fill={c} />
    ))}
    <circle cx={x} cy={y} r={2.4} fill="#ffd34d" />
  </g>
);

const Emoji = ({ x, y, size, children }: { x: number; y: number; size: number; children: string }) => (
  <text x={x} y={y} fontSize={size} textAnchor="middle" dominantBaseline="central" fontFamily={EMOJI_FONT}>{children}</text>
);

const Mountain = ({ x, w, h, c, snow = true }: { x: number; w: number; h: number; c: string; snow?: boolean }) => (
  <g>
    <path d={`M${x - w / 2} 215 L${x} ${215 - h} L${x + w / 2} 215 Z`} fill={c} />
    {snow && <path d={`M${x - w * 0.12} ${215 - h * 0.76} L${x} ${215 - h} L${x + w * 0.12} ${215 - h * 0.76} l-${w * 0.04} 8 l-${w * 0.04} -6 l-${w * 0.04} 8 Z`} fill="#fff" />}
  </g>
);

const Sparkles = ({ pts }: { pts: [number, number][] }) => (
  <g fill="#fff6a8">
    {pts.map(([x, y], i) => <path key={i} d={`M${x} ${y - 8} l3 5 l5 3 l-5 3 l-3 5 l-3 -5 l-5 -3 l5 -3z`} />)}
  </g>
);

const SCENES: Record<string, () => ReactNode> = {
  da: () => (
    <Frame>
      <Cloud x={70} y={50} s={0.8} />
      <Tree x={350} y={180} s={0.9} />
      <DinoG look={PINK_NECK} x={170} y={130} scale={1.15} />
      <DinoG look={GREEN} x={300} y={200} scale={0.3} />
      <path d="M60 110 L60 70 M50 80 L60 66 L70 80" stroke="#f29a4a" strokeWidth={6} strokeLinecap="round" fill="none" />
      <path d="M60 150 L60 190 M50 180 L60 194 L70 180" stroke="#f29a4a" strokeWidth={6} strokeLinecap="round" fill="none" />
    </Frame>
  ),
  xiao: () => (
    <Frame>
      <Sun x={340} y={50} r={22} />
      <Tree x={60} y={175} s={0.8} />
      <DinoG look={GREEN} x={222} y={150} scale={0.42} />
      <g transform="translate(220 212)">
        <path d="M-40 0 Q-44 -30 -30 -36 L-18 -26 L-6 -40 L6 -26 L18 -40 L32 -26 Q44 -16 40 0 Z" fill="#f6e7c8" />
        <ellipse cx={0} cy={4} rx={44} ry={10} fill="#e9d3a8" />
      </g>
      <path d="M160 120 q-10 -14 0 -26 M280 120 q10 -14 0 -26" stroke="#ffc93c" strokeWidth={4} fill="none" strokeLinecap="round" />
      <Egg x={130} y={220} s={0.7} />
      <Egg x={310} y={222} s={0.6} c="#e8f0d8" spot="#a8c88a" />
    </Frame>
  ),
  ren: () => (
    <Frame>
      <Cloud x={300} y={50} s={0.9} />
      <Emoji x={150} y={150} size={110}>🧒</Emoji>
      <DinoG look={MASCOT} x={290} y={160} scale={0.75} flip />
      <Flower x={60} y={215} />
      <Flower x={360} y={225} c="#ffd34d" />
    </Frame>
  ),
  kou: () => (
    <Frame>
      <Tree x={340} y={170} />
      <DinoG look={{ ...MASCOT, features: ['teeth', 'bigHead'], mouth: 'open' }} x={170} y={135} scale={1.15} />
      <circle cx={270} cy={110} r={14} fill="#e8574f" />
      <path d="M270 96 q4 -8 10 -8" stroke="#4f9a4a" strokeWidth={3} fill="none" />
    </Frame>
  ),
  shou: () => (
    <Frame>
      <Cloud x={80} y={50} s={0.7} />
      <Emoji x={130} y={130} size={120}>✋</Emoji>
      <DinoG look={BLUE} x={290} y={160} scale={0.8} flip />
      <Sparkles pts={[[200, 80], [215, 120], [190, 150]]} />
    </Frame>
  ),

  shan: () => (
    <Frame sky={['#9fd4f5', '#fdf3df']}>
      <Cloud x={60} y={45} s={0.8} />
      <Mountain x={110} w={170} h={110} c="#b98a6a" />
      <Mountain x={300} w={180} h={120} c="#a87a5c" />
      <Mountain x={200} w={220} h={170} c="#c79a72" />
      <DinoG look={PINK_NECK} x={330} y={190} scale={0.45} flip />
    </Frame>
  ),
  shui: () => (
    <Frame>
      <Sun x={60} y={50} r={20} />
      <path d="M0 200 Q100 180 200 205 T400 195 V240 Q300 225 200 240 T0 235Z" fill="#6cc0ea" />
      <path d="M40 215 q20 -6 40 0 M180 222 q20 -6 40 0 M300 212 q20 -6 40 0" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
      <DinoG look={{ ...GREEN, body: 'quad' }} x={230} y={160} scale={0.65} />
      <circle cx={300} cy={196} r={5} fill="#a8dcf5" />
      <circle cx={310} cy={186} r={3.5} fill="#a8dcf5" />
    </Frame>
  ),
  mu: () => (
    <Frame>
      <Cloud x={330} y={45} s={0.7} />
      <Tree x={150} y={150} s={1.6} />
      <Tree x={50} y={190} s={0.7} />
      <DinoG look={PINK_NECK} x={300} y={150} scale={0.8} flip />
    </Frame>
  ),
  huo: () => (
    <Frame sky={['#ffcf9e', '#fff2dc']}>
      <g transform="translate(200 190)">
        <path d="M-40 20 L40 0 M-40 0 L40 20" stroke="#8a5a32" strokeWidth={12} strokeLinecap="round" />
        <path d="M0 -110 C30 -70 50 -50 40 -10 C34 10 -34 10 -40 -10 C-50 -50 -20 -60 0 -110Z" fill="#ff7a3c" />
        <path d="M0 -70 C18 -46 26 -30 20 -8 C14 4 -14 4 -20 -8 C-24 -30 -10 -40 0 -70Z" fill="#ffd34d" />
        <circle cx={-50} cy={-80} r={4} fill="#ff9a3c" />
        <circle cx={56} cy={-96} r={3} fill="#ff9a3c" />
      </g>
      <DinoG look={MASCOT} x={330} y={170} scale={0.55} flip />
    </Frame>
  ),
  tu: () => (
    <Frame ground="#c9a27a">
      <Sun x={340} y={50} r={20} />
      <path d="M100 220 Q160 150 220 220 Z" fill="#9c7650" />
      <path d="M160 168 v-26" stroke="#4f9a4a" strokeWidth={4} />
      <ellipse cx={150} cy={142} rx={10} ry={6} fill="#6cbc5a" transform="rotate(-30 150 142)" />
      <ellipse cx={170} cy={140} rx={10} ry={6} fill="#6cbc5a" transform="rotate(30 170 140)" />
      <DinoG look={GREEN} x={290} y={170} scale={0.6} flip />
      <Emoji x={80} y={232} size={22}>💎</Emoji>
    </Frame>
  ),

  ri: () => (
    <Frame sky={['#ffd9a0', '#fff6e0']}>
      <Sun x={200} y={110} r={56} />
      {[...Array(10)].map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return <path key={i} d={`M${200 + 70 * Math.cos(a)} ${110 + 70 * Math.sin(a)} L${200 + 88 * Math.cos(a)} ${110 + 88 * Math.sin(a)}`} stroke="#ffc93c" strokeWidth={6} strokeLinecap="round" />;
      })}
      <DinoG look={GREEN} x={330} y={185} scale={0.5} flip />
    </Frame>
  ),
  yue: () => (
    <Frame night ground="#5a7a5a">
      {[[40, 40], [90, 90], [320, 40], [360, 110], [150, 30], [260, 80]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={2.5} fill="#fff6c8" />)}
      <path d="M220 40 A60 60 0 1 0 220 160 A46 46 0 1 1 220 40Z" fill="#ffe98a" />
      <DinoG look={{ ...PINK_NECK }} x={90} y={180} scale={0.5} />
    </Frame>
  ),
  tian: () => (
    <Frame sky={['#7cc6f5', '#e6f6ff']} ground="#a8d98a">
      <Cloud x={70} y={60} s={0.9} />
      <Cloud x={330} y={90} s={0.7} />
      <DinoG look={TEAL_FLY} x={210} y={80} scale={0.55} />
      <DinoG look={MASCOT} x={110} y={200} scale={0.4} />
      <path d="M300 50 q8 -8 16 0 q8 -8 16 0" stroke="#3a2e2a" strokeWidth={2.5} fill="none" />
    </Frame>
  ),
  di: () => (
    <Frame ground="#8fca6a">
      <Cloud x={300} y={50} s={0.6} />
      <path d="M0 160 Q200 140 400 160 V260 H0Z" fill="#9fd57a" />
      <path d="M0 200 Q200 180 400 200 V260 H0Z" fill="#7fbf5a" />
      <DinoG look={{ ...BLUE, features: ['feathers'] }} x={220} y={170} scale={0.6} />
      <path d="M120 230 q-10 0 -18 -6 M140 236 q-12 0 -22 -4" stroke="#5a8a3a" strokeWidth={3} fill="none" strokeLinecap="round" />
      <Flower x={60} y={220} />
      <Flower x={340} y={228} c="#ffd34d" />
    </Frame>
  ),
  yun: () => (
    <Frame sky={['#8fd0f8', '#eef8ff']}>
      <Cloud x={120} y={80} s={1.8} />
      <Cloud x={290} y={60} s={1.3} />
      <Cloud x={230} y={140} s={1} />
      <DinoG look={GREEN} x={330} y={195} scale={0.4} flip />
    </Frame>
  ),

  ba: () => (
    <Frame>
      <Sun x={60} y={50} r={18} />
      <DinoG look={{ ...BLUE, body: 'quad' }} x={200} y={150} scale={0.95} />
      <DinoG look={GREEN} x={190} y={82} scale={0.32} />
    </Frame>
  ),
  ma: () => (
    <Frame sky={['#ffd6e6', '#fff4f0']}>
      <DinoG look={{ ...PINK_NECK }} x={180} y={140} scale={0.95} />
      <g transform="translate(260 210)">
        <ellipse cx={0} cy={6} rx={40} ry={10} fill="#c9a27a" />
        <Egg x={-16} y={-8} s={0.9} />
        <Egg x={14} y={-10} s={0.95} c="#e8f0d8" spot="#a8c88a" />
      </g>
      <Emoji x={250} y={70} size={34}>💗</Emoji>
    </Frame>
  ),
  wo: () => (
    <Frame>
      <Cloud x={320} y={50} s={0.7} />
      <DinoG look={MASCOT} x={200} y={140} scale={1.05} />
      <Emoji x={300} y={130} size={56}>👈</Emoji>
      <Sparkles pts={[[110, 70], [290, 80], [120, 180]]} />
    </Frame>
  ),
  jia: () => (
    <Frame sky={['#ffb98a', '#ffe9cf']}>
      <g transform="translate(140 210)">
        <rect x={-60} y={-80} width={120} height={80} rx={8} fill="#f6e2c0" />
        <path d="M-78 -76 L0 -140 L78 -76 Z" fill="#e8705a" />
        <rect x={-16} y={-46} width={32} height={46} rx={14} fill="#a0703f" />
        <rect x={26} y={-66} width={24} height={20} rx={4} fill="#ffe27a" />
      </g>
      <DinoG look={GREEN} x={290} y={180} scale={0.5} flip />
    </Frame>
  ),
  ni: () => (
    <Frame>
      <Cloud x={80} y={50} s={0.7} />
      <DinoG look={BLUE} x={170} y={140} scale={1} />
      <g transform="translate(300 80)">
        <path d="M-50 -30 h100 a14 14 0 0 1 14 14 v36 a14 14 0 0 1 -14 14 h-70 l-16 16 l2 -16 h-16 a14 14 0 0 1 -14 -14 v-36 a14 14 0 0 1 14 -14z" fill="#fff" />
        <Emoji x={0} y={2} size={36}>👋</Emoji>
      </g>
    </Frame>
  ),
};

export function Scene({ charId }: { charId: string }) {
  const render = SCENES[charId];
  return render ? <>{render()}</> : <Frame>{null}</Frame>;
}

export function ListenScene({ sentence }: { sentence?: boolean }) {
  return (
    <Frame>
      <Cloud x={70} y={50} s={0.8} />
      <Cloud x={330} y={70} s={0.6} />
      <DinoG look={GREEN} x={170} y={150} scale={0.95} />
      {sentence ? (
        <g transform="translate(300 100)">
          <path d="M-46 -30 h92 a14 14 0 0 1 14 14 v36 a14 14 0 0 1 -14 14 h-62 l-18 16 l4 -16 h-16 a14 14 0 0 1 -14 -14 v-36 a14 14 0 0 1 14 -14z" fill="#fff" />
          {[-24, 0, 24].map((x) => <circle key={x} cx={x} cy={2} r={6} fill="#5fae4f" />)}
        </g>
      ) : (
        <g fill="#5fae4f">
          <Emoji x={290} y={90} size={40}>🎵</Emoji>
          <Emoji x={340} y={140} size={30}>🎶</Emoji>
        </g>
      )}
    </Frame>
  );
}

export function HeroScene() {
  return (
    <Frame sky={['#c8ecff', '#fdf6e3']} width={800} align="xMaxYMax">
      <Cloud x={500} y={46} s={0.9} />
      <Cloud x={700} y={30} s={0.6} />
      <Mountain x={560} w={200} h={90} c="#c9b3a0" snow={false} />
      <Tree x={750} y={150} s={1.2} />
      <DinoG look={PINK_NECK} x={690} y={150} scale={0.85} flip />
      <DinoG look={MASCOT} x={560} y={172} scale={0.5} />
      <DinoG look={{ body: 'quad', color: '#6fa8dc', belly: '#e1efff', accent: '#4a78b0', features: ['plates'] }} x={620} y={212} scale={0.36} />
      <Egg x={470} y={228} s={0.8} c="#f2d6e8" spot="#d9a2c4" />
      <Egg x={495} y={232} s={0.7} />
      <Egg x={530} y={236} s={0.65} c="#d8eecf" spot="#9cc88a" />
      <Flower x={450} y={240} />
      <Flower x={770} y={242} c="#ffd34d" />
    </Frame>
  );
}
