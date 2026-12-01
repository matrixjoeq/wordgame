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

const INK = '#3a2e2a';
const PINK_MOM: DinoLook = { body: 'biped', color: '#f2a7c8', belly: '#ffe8f2', accent: '#e07aa8' };

/** Same transform DinoG applies, so overlays (arms, ties, bows) can be drawn in a dino's own 200×200 coordinates. */
const At = ({ x, y, s = 1, children }: { x: number; y: number; s?: number; children: ReactNode }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) translate(-100 -100)`}>{children}</g>
);

/** Arm bent through `pts`, ending in a fist at `hand` with the index finger reaching to `tip`. */
const PointingArm = ({ pts, hand, tip, color }: { pts: string; hand: [number, number]; tip: [number, number]; color: string }) => (
  <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path d={pts} stroke={INK} strokeWidth={18} />
    <path d={`M${hand[0]} ${hand[1]} L${tip[0]} ${tip[1]}`} stroke={INK} strokeWidth={11} />
    <circle cx={hand[0]} cy={hand[1]} r={13} fill={INK} />
    <path d={pts} stroke={color} strokeWidth={14} />
    <path d={`M${hand[0]} ${hand[1]} L${tip[0]} ${tip[1]}`} stroke={color} strokeWidth={7} />
    <circle cx={hand[0]} cy={hand[1]} r={11} fill={color} />
  </g>
);

const ImpactLines = ({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} stroke="#fff" strokeWidth={4} strokeLinecap="round">
    <path d="M-22 -4 h-14 M-20 -16 l-12 -8 M-20 8 l-12 6" />
  </g>
);

const BigFlower = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0 V-130" stroke="#4f9a4a" strokeWidth={8} />
    <ellipse cx={-24} cy={-50} rx={24} ry={10} fill="#6cbc5a" transform="rotate(-30 -24 -50)" />
    <ellipse cx={24} cy={-80} rx={24} ry={10} fill="#6cbc5a" transform="rotate(30 24 -80)" />
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <circle key={a} cx={30 * Math.cos((a * Math.PI) / 180)} cy={-150 + 30 * Math.sin((a * Math.PI) / 180)} r={20} fill="#ff8fa3" />
    ))}
    <circle cx={0} cy={-150} r={18} fill="#ffd34d" />
  </g>
);

/** A whole child, legs apart like the strokes of 人, waving with the right arm. */
const Person = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M0 156 L-30 228 M0 156 L30 228" stroke="#3d5a99" strokeWidth={17} strokeLinecap="round" />
    <ellipse cx={-36} cy={232} rx={14} ry={7} fill={INK} />
    <ellipse cx={36} cy={232} rx={14} ry={7} fill={INK} />
    <path d="M-16 112 L-34 154" stroke="#ffd9b8" strokeWidth={12} strokeLinecap="round" />
    <path d="M16 112 L44 72" stroke="#ffd9b8" strokeWidth={12} strokeLinecap="round" />
    <circle cx={47} cy={66} r={10} fill="#ffd9b8" />
    <rect x={-24} y={98} width={48} height={66} rx={16} fill="#ff8a5c" />
    <circle cx={0} cy={72} r={28} fill="#ffd9b8" />
    <path d="M-28 70 Q-30 38 0 40 Q30 38 28 70 Q20 54 0 54 Q-18 54 -28 70Z" fill={INK} />
    <circle cx={-10} cy={74} r={3.5} fill={INK} />
    <circle cx={10} cy={74} r={3.5} fill={INK} />
    <path d="M-9 86 Q0 94 9 86" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
    <ellipse cx={-18} cy={84} rx={5} ry={3} fill="#ff8fa3" opacity={0.6} />
    <ellipse cx={18} cy={84} rx={5} ry={3} fill="#ff8fa3" opacity={0.6} />
  </g>
);

/** Close-up of a dino face where the wide-open, roughly square mouth is the main subject. */
const BigMouthHead = () => (
  <g>
    <ellipse cx={120} cy={280} rx={130} ry={70} fill="#f29a4a" />
    <ellipse cx={190} cy={140} rx={160} ry={112} fill="#f29a4a" />
    <ellipse cx={92} cy={74} rx={26} ry={26} fill="#fff" />
    <circle cx={98} cy={76} r={15} fill={INK} />
    <circle cx={103} cy={70} r={5} fill="#fff" />
    <circle cx={300} cy={66} r={4} fill={INK} />
    <circle cx={316} cy={70} r={4} fill={INK} />
    <ellipse cx={110} cy={130} rx={16} ry={10} fill="#ff8fa3" opacity={0.5} />
    <rect x={146} y={98} width={176} height={128} rx={34} fill="#8a2f3a" />
    <ellipse cx={234} cy={202} rx={56} ry={20} fill="#e8798a" />
    {[166, 196, 226, 256, 286].map((x) => <path key={x} d={`M${x} 98 l10 18 l10 -18Z`} fill="#fff" />)}
    {[180, 270].map((x) => <path key={x} d={`M${x} 226 l10 -16 l10 16Z`} fill="#fff" />)}
  </g>
);

const SCENES: Record<string, () => ReactNode> = {
  da: () => (
    <Frame>
      <Cloud x={345} y={40} s={0.6} />
      <Cloud x={60} y={56} s={0.7} />
      <DinoG look={PINK_NECK} x={186} y={116} scale={1.46} />
      <Tree x={30} y={216} s={0.42} />
      <Flower x={330} y={236} />
      <ImpactLines x={112} y={244} />
      <ImpactLines x={256} y={244} flip />
    </Frame>
  ),
  xiao: () => (
    <Frame>
      <Sun x={340} y={50} r={22} />
      <BigFlower x={110} y={232} />
      <g transform="translate(222 226)">
        <path d="M-12 0 Q-14 -12 -10 -14 L-6 -10 L-2 -16 L2 -10 L6 -16 L10 -10 Q14 -6 12 0 Z" fill="#f6e7c8" />
        <ellipse cx={0} cy={1} rx={13} ry={4} fill="#e9d3a8" />
      </g>
      <DinoG look={GREEN} x={222} y={206} scale={0.13} />
      <g>
        <circle cx={222} cy={210} r={36} fill="#fff" opacity={0.25} />
        <circle cx={222} cy={210} r={36} fill="none" stroke="#8a5a32" strokeWidth={7} />
        <path d="M248 236 L274 254" stroke="#8a5a32" strokeWidth={12} strokeLinecap="round" />
      </g>
    </Frame>
  ),
  ren: () => (
    <Frame>
      <Cloud x={300} y={50} s={0.9} />
      <Person x={140} />
      <path d="M200 52 q10 6 8 18 M212 44 q14 8 12 26" stroke="#f29a4a" strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <DinoG look={MASCOT} x={295} y={160} scale={0.75} flip />
      <Flower x={40} y={225} />
      <Flower x={370} y={228} c="#ffd34d" />
    </Frame>
  ),
  kou: () => (
    <Frame>
      <BigMouthHead />
      <circle cx={362} cy={160} r={20} fill="#e8574f" />
      <path d="M362 140 q4 -10 12 -10" stroke="#4f9a4a" strokeWidth={3} fill="none" />
      <path d="M392 150 h-6 M394 162 h-8 M392 174 h-6" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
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
    <Frame ground={null}>
      <path d="M0 112 Q200 100 400 114 V260 H0Z" fill="#b8865a" />
      <path d="M0 165 Q200 150 400 168 V260 H0Z" fill="#a0703f" />
      <path d="M0 215 Q200 200 400 218 V260 H0Z" fill="#875a32" />
      {[[40, 140], [330, 136], [90, 196], [250, 190], [370, 205], [60, 240], [200, 246]].map(([cx, cy], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={7 + (i % 3) * 2} ry={5} fill="#d9b58c" opacity={0.8} />
      ))}
      <path d="M120 232 q8 -8 16 0 t16 0 t16 0" stroke="#e98a9a" strokeWidth={6} fill="none" strokeLinecap="round" />
      <ellipse cx={250} cy={122} rx={42} ry={14} fill="#5e3d20" />
      {[[214, 88, 7], [236, 70, 6], [270, 76, 8], [292, 96, 5], [250, 56, 5]].map(([cx, cy, r]) => <circle key={cx} cx={cx} cy={cy} r={r} fill="#9c6a3c" />)}
      <path d="M220 102 q-4 -10 -2 -18 M282 104 q6 -8 6 -16" stroke="#fff" strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.8} />
      <g transform="translate(262 222)">
        <path d="M-16 -8 L-8 -18 H8 L16 -8 L0 12 Z" fill="#6fd0f0" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
        <path d="M-16 -8 H16 M-8 -18 L0 12 L8 -18" stroke="#fff" strokeWidth={1.5} fill="none" opacity={0.8} />
      </g>
      <Sparkles pts={[[238, 204], [288, 238]]} />
      <path d="M260 200 V140" stroke="#fff" strokeWidth={3} strokeDasharray="6 6" opacity={0.7} />
      <DinoG look={GREEN} x={156} y={74} scale={0.5} />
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
      <circle cx={225} cy={110} r={92} fill="#fff6c8" opacity={0.12} />
      <path d="M250 38 A75 75 0 1 0 250 188 A95 95 0 0 1 250 38Z" fill="#ffe98a" />
      <DinoG look={{ ...PINK_NECK }} x={80} y={185} scale={0.45} />
    </Frame>
  ),
  tian: () => (
    <Frame sky={['#4fa8ec', '#d8f0ff']} ground={null}>
      <path d="M0 238 Q200 226 400 240 V260 H0Z" fill="#8fca6a" />
      <DinoG look={TEAL_FLY} x={270} y={78} scale={0.62} />
      {[[60, 40], [92, 58], [150, 34], [340, 170], [368, 186]].map(([x, y]) => (
        <path key={x} d={`M${x - 10} ${y} q5 -6 10 0 q5 -6 10 0`} stroke="#3a2e2a" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      ))}
      <path d="M86 214 Q120 170 128 118" stroke="#fff" strokeWidth={1.5} fill="none" />
      <g transform="translate(128 100)">
        <path d="M0 -26 L20 0 L0 26 L-20 0 Z" fill="#ff7a6a" />
        <path d="M0 -26 V26 M-20 0 H20" stroke="#ffd34d" strokeWidth={3} />
        <path d="M0 26 q-8 12 0 22 q8 10 0 22" stroke="#ffd34d" strokeWidth={2.5} fill="none" />
      </g>
      <DinoG look={MASCOT} x={72} y={214} scale={0.3} />
    </Frame>
  ),
  di: () => (
    <Frame ground={null}>
      <path d="M0 74 Q200 58 400 76 V260 H0Z" fill="#a8dc86" />
      <path d="M0 140 Q200 120 400 142 V260 H0Z" fill="#94ce70" />
      <path d="M0 200 Q200 182 400 204 V260 H0Z" fill="#7fbf5a" />
      <path d="M-20 262 Q140 212 210 168 T430 88" stroke="#e8cf9c" strokeWidth={36} fill="none" strokeLinecap="round" />
      {[[50, 236], [82, 222], [116, 212], [148, 198]].map(([x, y], i) => (
        <g key={x} fill="#b89a68" transform={`translate(${x} ${y}) rotate(-28)`}>
          <ellipse cx={0} cy={i % 2 ? -5 : 5} rx={6} ry={4} />
          {[-5, 0, 5].map((dx) => <circle key={dx} cx={6 + Math.abs(dx) * -0.2} cy={(i % 2 ? -5 : 5) + dx} r={1.8} />)}
        </g>
      ))}
      <DinoG look={{ ...BLUE, features: ['feathers'] }} x={232} y={146} scale={0.6} />
      <path d="M160 130 h-30 M164 146 h-40 M160 162 h-28" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.9} />
      <Flower x={40} y={150} />
      <Flower x={350} y={200} c="#ffd34d" />
      <Flower x={300} y={100} />
      <ellipse cx={110} cy={110} rx={14} ry={8} fill="#b8b0a0" />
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
      <Sun x={50} y={44} r={18} />
      <At x={200} y={140} s={1.05}>
        <DinoG look={BLUE} x={100} y={100} />
        <DinoG look={GREEN} x={72} y={66} scale={0.38} />
        <path d="M108 108 L120 108 L114 116 Z" fill="#e8574f" />
        <path d="M114 114 L106 146 L114 156 L122 146 Z" fill="#e8574f" />
        <path d="M144 94 q8 -7 14 0 q6 -7 14 0 q-6 9 -14 3 q-8 6 -14 -3z" fill={INK} />
      </At>
      <path d="M58 236 l8 -4 M78 230 l8 -4 M98 236 l8 -4" stroke="#6a8a4a" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
    </Frame>
  ),
  ma: () => (
    <Frame sky={['#ffd6e6', '#fff4f0']}>
      <At x={190} y={140} s={1.05}>
        <DinoG look={PINK_MOM} x={100} y={100} />
        <g fill="#e8577f">
          <path d="M120 50 L98 36 L100 62 Z" />
          <path d="M120 50 L142 34 L142 62 Z" />
          <circle cx={120} cy={50} r={7} />
        </g>
        <path d="M124 62 l-3 -7 M131 60 l0 -8 M138 62 l3 -7" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
        {[[96, 104], [104, 110], [113, 113], [122, 112], [131, 108]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r={3.6} fill="#fff" stroke="#e8c8d8" />)}
        <Egg x={122} y={146} s={1.25} c="#e8f0d8" spot="#a8c88a" />
        <path d="M110 128 Q142 124 144 146 Q140 164 112 166" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M110 128 Q142 124 144 146 Q140 164 112 166" stroke={PINK_MOM.color} strokeWidth={10} fill="none" strokeLinecap="round" />
      </At>
      <Emoji x={300} y={60} size={34}>💗</Emoji>
      <Emoji x={80} y={80} size={24}>💗</Emoji>
    </Frame>
  ),
  wo: () => (
    <Frame>
      <Cloud x={330} y={50} s={0.7} />
      <At x={200} y={130} s={1.2}>
        <DinoG look={MASCOT} x={100} y={100} />
        <circle cx={108} cy={150} r={12} fill="#fff6a8" opacity={0.9} />
        <PointingArm pts="M124 120 L154 134 L140 152" hand={[140, 152]} tip={[114, 150]} color={MASCOT.color} />
      </At>
      <Sparkles pts={[[90, 70], [310, 110], [100, 190]]} />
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
      <ellipse cx={300} cy={176} rx={78} ry={66} fill="#fff6a8" opacity={0.7} />
      <At x={120} y={150} s={0.85}>
        <DinoG look={BLUE} x={100} y={100} />
        <PointingArm pts="M124 124 Q150 128 170 114" hand={[176, 112]} tip={[200, 108]} color={BLUE.color} />
      </At>
      <DinoG look={GREEN} x={290} y={160} scale={0.75} flip />
      <path d="M306 104 q-6 -10 2 -18 M318 100 q-2 -12 8 -18" stroke="#4f9a4a" strokeWidth={3} fill="none" strokeLinecap="round" />
      <g transform="translate(110 46)">
        <path d="M-40 -26 h80 a12 12 0 0 1 12 12 v28 a12 12 0 0 1 -12 12 h-48 l-14 14 l2 -14 h-20 a12 12 0 0 1 -12 -12 v-28 a12 12 0 0 1 12 -12z" fill="#fff" />
        <Emoji x={0} y={0} size={30}>👋</Emoji>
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
