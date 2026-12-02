import { useId, type ReactNode } from 'react';
import { DinoG, MASCOT, type DinoLook } from './Dino';

// Species and colours are spread so no level leans on one kind of dinosaur, and none adds a cue for
// another character in its level (horns in 一–五, wings near 鸟/飞, long necks near 大, icy or fiery colours near 冰/雪/火).
const look = (body: DinoLook['body'], color: string, belly: string, accent: string, ...features: NonNullable<DinoLook['features']>): DinoLook => ({ body, color, belly, accent, features });
const BRACHIO_PINK = look('longneck', '#d79bd0', '#f8e6f4', '#b56aae');
const BRACHIO_OCHRE = look('longneck', '#e2b64e', '#fff1cc', '#b8862a');
const BRACHIO_SKY = look('longneck', '#8cc6e6', '#e8f6ff', '#5a96c0');
const DIPLO = look('longneck', '#b9a2e8', '#f0e8ff', '#8a6ac8', 'longTail');
const COMPY = look('biped', '#a7d36a', '#effad9', '#6fae3a');
const STEGO = look('quad', '#4fbf9a', '#e0f7e6', '#f4c84b', 'plates');
const STEGO_GOLD = look('quad', '#f0b450', '#fff0cf', '#d9663a', 'plates');
const ANKY = look('quad', '#9cba6a', '#edf3d8', '#6f8a3e', 'armor', 'club');
const ANKY_RUST = look('quad', '#cf8a5a', '#f8e3d2', '#9a5a34', 'armor', 'club');
const TRIKE = look('quad', '#6fbf6a', '#e6f5c9', '#f2c75c', 'horns3', 'frill');
const TRIKE_PINK = look('quad', '#ef9fb4', '#ffe8ee', '#c9668a', 'horns3', 'frill');
const PROTO = look('quad', '#e4b98a', '#fbecd8', '#b98252', 'smallFrill');
const PARA = look('biped', '#6fb8c9', '#e2f5f8', '#f08a5d', 'tubeCrest');
const PARA_GREEN = look('biped', '#86c46a', '#eef8dc', '#e8574f', 'tubeCrest');
const RAPTOR = look('biped', '#e8b54a', '#fff0c8', '#d47a3a', 'feathers', 'sickle');
const DEINO = look('biped', '#6a7cc8', '#e3e7fa', '#f2b84a', 'feathers', 'sickle');
const SPINO = look('biped', '#4fa38c', '#dff3ea', '#f08c4a', 'sail');
const OVI = look('biped', '#f2a7a0', '#ffe9e5', '#e0605a', 'beakCrest', 'feathers');
const CORY = look('biped', '#f3c66a', '#fff3d1', '#e8574f', 'comb');
const THERIZINO = look('biped', '#b49ad6', '#f1eafa', '#7f62b0', 'bigClaws', 'feathers');
const PACHY = look('biped', '#c9a27a', '#f6e9da', '#8e6a4a', 'dome');
const DUCK = look('biped', '#8fb6e8', '#e6f0ff', '#f7c46c', 'bill');
const DUCK_PINK = look('biped', '#f0a0c0', '#ffe8f2', '#f7c46c', 'bill');
const IGUANO = look('biped', '#86b06f', '#eaf4dc', '#5c8a48', 'thumb');
const NI_POINTER = look('biped', '#f2cc5a', '#fff6d8', '#d8a830');
const NI_TARGET = look('biped', '#b9a2e8', '#f0e8ff', '#8a6ac8');
const PTERO = look('flyer', '#6fc2b4', '#e2f7f2', '#a8e0d6');
const PTERO_CORAL = look('flyer', '#f29a7a', '#ffe8de', '#f7c29e');

const EMOJI_FONT = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';

/** `flat` swaps the rolling hills for a level strip of ground, for scenes where hills would read as 山 or as two countable things. */
function Frame({ children, sky = ['#bfe6ff', '#fdf6e3'], ground = '#a8d98a', night = false, flat = false, width = 400, align = 'xMidYMid' }: { children: ReactNode; sky?: [string, string]; ground?: string | null; night?: boolean; flat?: boolean; width?: number; align?: string }) {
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
      {ground && flat && <rect y={214} width={width} height={46} fill={ground} />}
      {ground && !flat && (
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

/** A whole child striding, legs apart like the strokes of 人, arms relaxed at the sides. */
const Person = ({ x, shirt = '#ff8a5c' }: { x: number; shirt?: string }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M0 156 L-30 228 M0 156 L30 228" stroke="#3d5a99" strokeWidth={17} strokeLinecap="round" />
    <ellipse cx={-36} cy={232} rx={14} ry={7} fill={INK} />
    <ellipse cx={36} cy={232} rx={14} ry={7} fill={INK} />
    <path d="M-16 112 L-34 154 M16 112 L34 154" stroke="#ffd9b8" strokeWidth={12} strokeLinecap="round" />
    <rect x={-24} y={98} width={48} height={66} rx={16} fill={shirt} />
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

const BLADES = Array.from({ length: 40 }, (_, i) => ({ x: (i * 10.3) % 400, h: 60 + ((i * 37) % 70), lean: ((i * 13) % 20) - 10 }));
const SKIN = '#ffd9b8';

function starPath(cx: number, cy: number, r: number, inner = 0.45) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * inner : r;
    return `${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
  });
  return `M${pts.join(' L')}Z`;
}

const Star = ({ x, y, r, fill = '#ffe27a' }: { x: number; y: number; r: number; fill?: string }) => <path d={starPath(x, y, r)} fill={fill} strokeLinejoin="round" />;

const Heart = ({ x, y, s, fill = '#ef4b5f' }: { x: number; y: number; s: number; fill?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 0.38 C-0.08 0.3 -0.5 0.02 -0.5 -0.28 C-0.5 -0.56 -0.18 -0.66 0 -0.4 C0.18 -0.66 0.5 -0.56 0.5 -0.28 C0.5 0.02 0.08 0.3 0 0.38Z" fill={fill} />
);

const Glow = ({ x, y, rx, ry = rx, c = '#fff6a8', o = 0.7 }: { x: number; y: number; rx: number; ry?: number; c?: string; o?: number }) => (
  <g>
    <ellipse cx={x} cy={y} rx={rx * 1.25} ry={ry * 1.25} fill={c} opacity={o * 0.4} />
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={c} opacity={o} />
  </g>
);

const Fish = ({ x, y, s = 1, c = '#ff9a3c', flip = false }: { x: number; y: number; s?: number; c?: string; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-22 0 L-38 -14 L-34 0 L-38 14 Z" fill={c} />
    <ellipse cx={0} cy={0} rx={26} ry={15} fill={c} />
    <path d="M-4 -14 Q4 -24 12 -13 Z" fill={c} />
    <path d="M6 -12 Q-2 0 6 12" stroke="#fff" strokeWidth={2} fill="none" opacity={0.7} />
    <circle cx={14} cy={-4} r={4.5} fill="#fff" />
    <circle cx={15.5} cy={-4} r={2.5} fill={INK} />
  </g>
);

const Bubbles = ({ pts }: { pts: [number, number, number][] }) => (
  <g fill="#fff" fillOpacity={0.35} stroke="#fff" strokeWidth={2}>
    {pts.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}
  </g>
);

const Scallop = ({ x, y, s = 1, c = '#ff9fa8', rot = 0 }: { x: number; y: number; s?: number; c?: string; rot?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-8 6 L-14 14 H14 L8 6 Z" fill={c} style={{ filter: 'brightness(0.9)' }} />
    <path d="M0 8 L-26 -6 Q-28 -26 -14 -32 Q0 -38 14 -32 Q28 -26 26 -6 Z" fill={c} />
    {[-20, -10, 0, 10, 20].map((dx) => <path key={dx} d={`M0 8 L${dx} -30`} stroke="#fff" strokeOpacity={0.7} strokeWidth={2.5} />)}
  </g>
);

const Conch = ({ x, y, s = 1, rot = 0 }: { x: number; y: number; s?: number; rot?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-20 6 Q-24 -10 -8 -16 L26 -4 Q14 14 -20 6Z" fill="#f6c27a" />
    <path d="M-20 6 Q-30 -4 -22 -14 Q-12 -22 -4 -12 Q-2 -2 -12 -2" stroke="#d98a3a" strokeWidth={3} fill="none" />
    <path d="M-2 -12 L4 6 M8 -9 L12 6 M16 -6 L18 4" stroke="#fff" strokeOpacity={0.7} strokeWidth={2} />
  </g>
);

/** A big angular rock standing on the ground at (x, y). */
const Boulder = ({ x, y, w, h, c, flip = false }: { x: number; y: number; w: number; h: number; c: string; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} strokeLinejoin="round">
    <path d={`M${-w / 2} 0 L${-w * 0.42} ${-h * 0.62} L${-w * 0.12} ${-h} L${w * 0.3} ${-h * 0.88} L${w / 2} ${-h * 0.3} L${w * 0.46} 0Z`} fill={c} />
    <path d={`M${-w * 0.12} ${-h} L${-w * 0.02} ${-h * 0.4} L${w / 2} ${-h * 0.3} L${w * 0.46} 0 L${-w * 0.1} 0 L${-w * 0.02} ${-h * 0.4}Z`} fill={INK} opacity={0.14} />
    <path d={`M${-w * 0.42} ${-h * 0.62} L${-w * 0.12} ${-h} L${-w * 0.16} ${-h * 0.62}Z`} fill="#fff" opacity={0.22} />
  </g>
);

const IceCube = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
    <path d="M-26 -14 L0 -26 L26 -14 L0 -2 Z" fill="#e4f8ff" opacity={0.85} />
    <path d="M-26 -14 L0 -2 V30 L-26 18 Z" fill="#7fd6f7" opacity={0.7} />
    <path d="M26 -14 L0 -2 V30 L26 18 Z" fill="#4fbdea" opacity={0.7} />
    <path d="M-26 -14 L0 -26 L26 -14 L26 18 L0 30 L-26 18 Z M0 -2 V30" stroke="#fff" strokeWidth={2.5} fill="none" />
    <path d="M-18 0 L-10 4 M-18 8 L-14 10" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
  </g>
);

const Penguin = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={-10} cy={0} rx={12} ry={5} fill="#f29a2a" />
    <ellipse cx={10} cy={0} rx={12} ry={5} fill="#f29a2a" />
    <ellipse cx={0} cy={-46} rx={26} ry={44} fill="#2f3a4a" />
    <ellipse cx={0} cy={-38} rx={17} ry={34} fill="#fff" />
    <path d="M-24 -60 L-30 -24 M24 -60 L30 -24" stroke="#2f3a4a" strokeWidth={9} strokeLinecap="round" />
    <circle cx={-7} cy={-74} r={3.5} fill="#fff" />
    <circle cx={7} cy={-74} r={3.5} fill="#fff" />
    <circle cx={-7} cy={-74} r={2} fill={INK} />
    <circle cx={7} cy={-74} r={2} fill={INK} />
    <path d="M-6 -66 L6 -66 L0 -58 Z" fill="#f29a2a" />
  </g>
);

const Leaf = ({ x, y, s = 1, rot = 0, c = '#6cbc5a' }: { x: number; y: number; s?: number; rot?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-16 0 Q0 -12 16 0 Q0 12 -16 0Z" fill={c} />
    <path d="M-14 0 H14" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.5} />
  </g>
);

const Bird = ({ x, y, s = 1, c = '#4a9ae8', flip = false }: { x: number; y: number; s?: number; c?: string; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-20 -2 L-38 -10 L-34 4 Z" fill={c} style={{ filter: 'brightness(0.85)' }} />
    <ellipse cx={-4} cy={0} rx={22} ry={16} fill={c} />
    <ellipse cx={0} cy={6} rx={12} ry={9} fill="#ffe9a8" />
    <circle cx={14} cy={-14} r={12} fill={c} />
    <path d="M24 -16 L36 -12 L24 -8 Z" fill="#f2a72a" />
    <circle cx={17} cy={-17} r={3} fill={INK} />
    <path d="M-16 -4 Q-4 -18 8 -4 Q-4 4 -16 -4Z" fill={c} style={{ filter: 'brightness(0.8)' }} />
    <path d="M-6 16 V24 M4 16 V24" stroke="#f2a72a" strokeWidth={3} strokeLinecap="round" />
  </g>
);

const Horse = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => {
  const c = '#c07a3e';
  const dark = '#7a4a26';
  const leg = (d: string, k = 1) => (
    <g style={{ filter: `brightness(${k})` }}>
      <path d={d} stroke={c} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-62 -8 Q-96 -14 -112 10 Q-92 0 -84 20 Q-80 4 -62 4Z" fill={dark} />
      {leg('M-44 10 L-74 30 L-96 26', 0.85)}
      {leg('M40 10 L66 30 L92 22', 0.85)}
      <ellipse cx={0} cy={-4} rx={64} ry={28} fill={c} />
      {leg('M-36 12 L-60 40 L-84 44')}
      {leg('M30 14 L58 40 L84 36')}
      {[[-96, 26], [92, 22], [-84, 44], [84, 36]].map(([hx, hy]) => <circle key={hx} cx={hx} cy={hy} r={8} fill={dark} />)}
      <path d="M34 -16 L64 -62 L86 -54 L60 8 Z" fill={c} />
      <ellipse cx={92} cy={-52} rx={28} ry={15} fill={c} transform="rotate(32 92 -52)" />
      <ellipse cx={108} cy={-38} rx={10} ry={8} fill="#a86630" />
      <path d="M68 -70 L72 -88 L80 -68 Z" fill={c} />
      <path d="M66 -66 Q40 -60 30 -30 Q22 -40 14 -24 Q12 -40 34 -52 Q24 -56 18 -48 Q30 -72 66 -66Z" fill={dark} />
      <circle cx={88} cy={-58} r={4} fill={INK} />
      <circle cx={89} cy={-59.5} r={1.4} fill="#fff" />
    </g>
  );
};

const Goat = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-34, -18, 18, 34].map((lx, i) => <rect key={lx} x={lx - 4} y={10} width={8} height={36} rx={4} fill={i % 2 ? '#6f6a64' : '#8a847c'} />)}
    {[[-40, -8], [-24, -18], [-6, -22], [12, -20], [30, -14], [42, -2], [30, 10], [10, 14], [-10, 14], [-30, 10], [-44, 4]].map(([cx, cy]) => (
      <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={15} fill="#fff" stroke="#e4e0d8" strokeWidth={2} />
    ))}
    <ellipse cx={0} cy={-2} rx={40} ry={18} fill="#fff" />
    <path d="M44 -14 L58 -40 L74 -32 L60 -6 Z" fill="#f4f0e8" />
    <ellipse cx={70} cy={-38} rx={20} ry={13} fill="#f4f0e8" transform="rotate(30 70 -38)" />
    <path d="M64 -46 Q52 -76 76 -74 Q90 -70 84 -56" stroke="#a8784a" strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d="M82 -24 Q84 -12 78 -6 Q76 -16 74 -24Z" fill="#e4e0d8" />
    <ellipse cx={56} cy={-46} rx={9} ry={4} fill="#e4dcd0" transform="rotate(-30 56 -46)" />
    <circle cx={72} cy={-42} r={3.4} fill={INK} />
  </g>
);

const Seal = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-86 10 L-110 -6 L-104 14 L-112 30 Z" fill="#7d8a9b" />
    <path d="M-90 16 Q-60 -26 10 -24 Q40 -20 46 -50 L80 -44 Q80 0 40 26 Q-20 40 -90 16Z" fill="#94a2b4" />
    <path d="M-60 22 Q-10 34 30 18" stroke="#c4cfdc" strokeWidth={10} fill="none" strokeLinecap="round" />
    <ellipse cx={10} cy={24} rx={18} ry={8} fill="#7d8a9b" transform="rotate(25 10 24)" />
    <circle cx={64} cy={-58} r={30} fill="#94a2b4" />
    <path d="M51 -66 q7 -8 14 0 M72 -68 q6 -7 12 0" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
  </g>
);

const Hat = ({ x, y, rot = 0 }: { x: number; y: number; rot?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse cx={0} cy={0} rx={30} ry={8} fill="#f2cc6a" />
    <path d="M-16 0 Q-16 -24 0 -24 Q16 -24 16 0Z" fill="#f2cc6a" />
    <path d="M-16 -6 H16" stroke="#e8574f" strokeWidth={5} />
  </g>
);

const SoccerBall = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#fff" stroke={INK} strokeWidth={2.5} />
    <path d={`M${[0, 1, 2, 3, 4].map((i) => `${(r * 0.42 * Math.sin((i * 2 * Math.PI) / 5)).toFixed(1)} ${(-r * 0.42 * Math.cos((i * 2 * Math.PI) / 5)).toFixed(1)}`).join(' L')}Z`} fill={INK} />
    {[0, 72, 144, 216, 288].map((a) => <path key={a} d={`M0 ${-r * 0.42} V${-r}`} transform={`rotate(${a})`} stroke={INK} strokeWidth={2.5} />)}
  </g>
);

const Footprint = ({ x, y, rot = 0, c = '#6a8a4a' }: { x: number; y: number; rot?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} fill={c} opacity={0.55}>
    <ellipse cx={0} cy={4} rx={7} ry={5} />
    {[-7, 0, 7].map((dx) => <ellipse key={dx} cx={dx} cy={-5} rx={2.6} ry={4} transform={`rotate(${dx * 2} ${dx} -5)`} />)}
  </g>
);

/** An open hand with five spread fingers. */
const OpenHand = ({ x, y, s = 1, c = SKIN }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c} stroke={INK} strokeWidth={3} strokeLinejoin="round">
    {[[-30, -34, -32], [-12, -50, -12], [6, -54, 6], [22, -46, 22], [34, -10, 60]].map(([fx, fy, rot]) => (
      <rect key={fx} x={fx - 7} y={fy - 4} width={14} height={40} rx={7} transform={`rotate(${rot} ${fx} ${fy + 16})`} />
    ))}
    <rect x={-32} y={-18} width={58} height={56} rx={22} />
    <rect x={-20} y={30} width={34} height={30} rx={8} />
  </g>
);

const SCENES: Record<string, () => ReactNode> = {
  da: () => (
    <Frame>
      <DinoG look={BRACHIO_PINK} x={186} y={116} scale={1.46} />
      <Cloud x={292} y={104} s={1.1} />
      <Cloud x={372} y={112} s={0.8} />
      <Cloud x={60} y={56} s={0.7} />
      <ImpactLines x={112} y={244} />
      <ImpactLines x={256} y={244} flip />
    </Frame>
  ),
  xiao: () => (
    <Frame flat>
      <circle cx={204} cy={208} r={46} fill="#fff6a8" opacity={0.35} />
      <circle cx={204} cy={208} r={46} fill="none" stroke="#ffc93c" strokeWidth={3} strokeDasharray="6 6" />
      {[160, 250].map((gx) => <path key={gx} d={`M${gx - 6} 218 l2 -16 l4 12 l3 -18 l3 18 l4 -12 l2 16Z`} fill="#5fae4f" />)}
      <g transform="translate(200 218)">
        <path d="M-12 0 Q-14 -12 -10 -14 L-6 -10 L-2 -16 L2 -10 L6 -16 L10 -10 Q14 -6 12 0 Z" fill="#f6e7c8" />
        <ellipse cx={0} cy={1} rx={13} ry={4} fill="#e9d3a8" />
      </g>
      <DinoG look={COMPY} x={200} y={198} scale={0.18} />
      <g transform="translate(234 208)">
        <ellipse rx={14} ry={11} fill="#e8463c" />
        <circle cx={13} cy={-3} r={6} fill={INK} />
        <path d="M0 -11 V11" stroke={INK} strokeWidth={1.5} />
        <circle cx={-6} cy={-4} r={2.5} fill={INK} />
        <circle cx={6} cy={4} r={2.5} fill={INK} />
        <circle cx={-5} cy={5} r={2} fill={INK} />
      </g>
      <g transform="translate(172 220)">
        <rect x={-4} y={-22} width={8} height={22} rx={3} fill="#f6ead2" />
        <path d="M-17 -20 Q0 -46 17 -20Z" fill="#e8574f" />
        <circle cx={-6} cy={-28} r={2.5} fill="#fff" />
        <circle cx={6} cy={-30} r={2} fill="#fff" />
      </g>
    </Frame>
  ),
  ren: () => (
    <Frame>
      <Cloud x={360} y={46} s={0.8} />
      <Person x={140} />
      <Person x={270} shirt="#5fae4f" />
      <path d="M78 200 h-30 M82 216 h-40 M78 232 h-28" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.9} />
    </Frame>
  ),
  kou: () => (
    <Frame>
      <g transform="translate(96 60) scale(0.5)">
        <BigMouthHead />
      </g>
      <circle cx={296} cy={136} r={20} fill="#e8574f" />
      <path d="M296 116 q4 -12 14 -12" stroke="#4f9a4a" strokeWidth={4} fill="none" />
      <path d="M334 124 h-12 M338 138 h-14 M334 152 h-12" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
    </Frame>
  ),
  shou: () => (
    <Frame>
      <Cloud x={80} y={50} s={0.7} />
      <path d="M-20 270 L104 166" stroke={INK} strokeWidth={36} strokeLinecap="round" />
      <path d="M-20 270 L104 166" stroke={SKIN} strokeWidth={30} strokeLinecap="round" />
      <g transform="rotate(55 150 140)">
        <OpenHand x={150} y={140} s={1} />
      </g>
      <path d="M420 270 L300 166" stroke={INK} strokeWidth={36} strokeLinecap="round" />
      <path d="M420 270 L300 166" stroke={DUCK.color} strokeWidth={30} strokeLinecap="round" />
      <g transform="translate(262 140) rotate(-55)" fill={DUCK.color} stroke={INK} strokeWidth={3} strokeLinejoin="round">
        {[-22, 0, 22].map((fx) => (
          <g key={fx}>
            <rect x={fx - 8} y={-62} width={16} height={44} rx={8} />
            <path d={`M${fx - 5} -60 L${fx} -74 L${fx + 5} -60Z`} fill="#fff" strokeWidth={2} />
          </g>
        ))}
        <rect x={-34} y={-26} width={68} height={60} rx={24} />
        <rect x={-20} y={28} width={40} height={30} rx={10} />
      </g>
      <Sparkles pts={[[206, 70], [190, 100], [224, 104]]} />
    </Frame>
  ),

  shan: () => (
    <Frame sky={['#9fd4f5', '#fdf3df']} flat>
      <Cloud x={60} y={45} s={0.8} />
      <Mountain x={110} w={170} h={110} c="#8d97a6" />
      <Mountain x={300} w={180} h={120} c="#7c8696" />
      <Mountain x={200} w={220} h={170} c="#9ba5b3" />
      <DinoG look={STEGO} x={262} y={198} scale={0.45} flip />
    </Frame>
  ),
  shui: () => (
    <Frame flat>
      <path d="M0 200 Q100 180 200 205 T400 195 V240 Q300 225 200 240 T0 235Z" fill="#6cc0ea" />
      <path d="M40 215 q20 -6 40 0 M180 222 q20 -6 40 0 M300 212 q20 -6 40 0" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
      <DinoG look={ANKY} x={230} y={160} scale={0.65} />
      <circle cx={300} cy={196} r={5} fill="#a8dcf5" />
      <circle cx={310} cy={186} r={3.5} fill="#a8dcf5" />
    </Frame>
  ),
  mu: () => (
    <Frame flat>
      <Cloud x={330} y={45} s={0.7} />
      <Tree x={150} y={150} s={1.6} />
      <Tree x={50} y={190} s={0.7} />
      <DinoG look={BRACHIO_OCHRE} x={300} y={150} scale={0.8} flip />
    </Frame>
  ),
  huo: () => (
    <Frame sky={['#ffcf9e', '#fff2dc']} flat>
      <g transform="translate(200 190)">
        {[-46, -24, 0, 24, 46].map((sx, i) => <ellipse key={sx} cx={sx} cy={i % 4 ? 18 : 10} rx={14} ry={9} fill="#9aa3ab" stroke="#7d868e" strokeWidth={2} />)}
        <path d="M0 -110 C30 -70 50 -50 40 -10 C34 10 -34 10 -40 -10 C-50 -50 -20 -60 0 -110Z" fill="#ff7a3c" />
        <path d="M0 -70 C18 -46 26 -30 20 -8 C14 4 -14 4 -20 -8 C-24 -30 -10 -40 0 -70Z" fill="#ffd34d" />
        <circle cx={-50} cy={-80} r={4} fill="#ff9a3c" />
        <circle cx={56} cy={-96} r={3} fill="#ff9a3c" />
      </g>
      <DinoG look={PARA} x={330} y={170} scale={0.55} flip />
    </Frame>
  ),
  tu: () => (
    <Frame ground={null}>
      <path d="M0 112 H400 V260 H0Z" fill="#b8865a" />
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
      <DinoG look={TRIKE} x={156} y={74} scale={0.5} />
    </Frame>
  ),

  ri: () => (
    <Frame sky={['#ffd9a0', '#fff6e0']}>
      <Sun x={200} y={120} r={70} />
      {[...Array(12)].map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <path key={i} d={`M${200 + 116 * Math.cos(a)} ${120 + 116 * Math.sin(a)} L${200 + 160 * Math.cos(a)} ${120 + 160 * Math.sin(a)}`} stroke="#ffb020" strokeWidth={12} strokeLinecap="round" />;
      })}
    </Frame>
  ),
  yue: () => (
    <Frame night ground="#5a7a5a">
      <g transform="translate(225 130) scale(1.32) translate(-225 -113)">
        <path d="M250 38 A75 75 0 1 0 250 188 A95 95 0 0 1 250 38Z" fill="#ffe98a" />
      </g>
      <DinoG look={DIPLO} x={80} y={185} scale={0.45} />
    </Frame>
  ),
  tian: () => (
    <Frame sky={['#4fa8ec', '#d8f0ff']} ground={null}>
      <DinoG look={PTERO} x={270} y={78} scale={0.62} />
      {[[60, 40], [92, 58], [150, 34], [340, 170], [368, 186]].map(([x, y]) => (
        <path key={x} d={`M${x - 10} ${y} q5 -6 10 0 q5 -6 10 0`} stroke="#3a2e2a" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      ))}
      <path d="M70 270 Q120 190 128 118" stroke="#fff" strokeWidth={1.5} fill="none" />
      <g transform="translate(128 100)">
        <path d="M0 -26 L20 0 L0 26 L-20 0 Z" fill="#ff7a6a" />
        <path d="M0 -26 V26 M-20 0 H20" stroke="#ffd34d" strokeWidth={3} />
        <path d="M0 26 q-8 12 0 22 q8 10 0 22" stroke="#ffd34d" strokeWidth={2.5} fill="none" />
      </g>
    </Frame>
  ),
  di: () => (
    <Frame ground={null}>
      <path d="M0 0 H400 V260 H0Z" fill="#a8dc86" />
      <path d="M0 140 Q200 120 400 142 V260 H0Z" fill="#94ce70" />
      <path d="M0 200 Q200 182 400 204 V260 H0Z" fill="#7fbf5a" />
      <path d="M-20 262 Q140 212 210 168 T430 88" stroke="#e8cf9c" strokeWidth={36} fill="none" strokeLinecap="round" />
      {[[50, 236], [82, 222], [116, 212], [148, 198]].map(([x, y], i) => (
        <g key={x} fill="#b89a68" transform={`translate(${x} ${y}) rotate(-28)`}>
          <ellipse cx={0} cy={i % 2 ? -5 : 5} rx={6} ry={4} />
          {[-5, 0, 5].map((dx) => <circle key={dx} cx={6 + Math.abs(dx) * -0.2} cy={(i % 2 ? -5 : 5) + dx} r={1.8} />)}
        </g>
      ))}
      <DinoG look={RAPTOR} x={232} y={146} scale={0.6} />
      <path d="M160 130 h-30 M164 146 h-40 M160 162 h-28" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.9} />
      <Flower x={40} y={150} />
      <Flower x={350} y={200} c="#ffd34d" />
      <Flower x={300} y={100} />
      <ellipse cx={110} cy={110} rx={14} ry={8} fill="#b8b0a0" />
    </Frame>
  ),
  yun: () => (
    <Frame sky={['#e4ecf6', '#f6f9fc']} ground={null}>
      <Cloud x={204} y={148} s={4.2} fill="#a9bdd6" />
      <Cloud x={200} y={138} s={4.2} />
      <circle cx={168} cy={136} r={9} fill={INK} />
      <circle cx={232} cy={136} r={9} fill={INK} />
      <circle cx={171} cy={133} r={3} fill="#fff" />
      <circle cx={235} cy={133} r={3} fill="#fff" />
      <path d="M182 160 Q200 176 218 160" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={146} cy={158} rx={11} ry={6} fill="#f7a8b8" opacity={0.7} />
      <ellipse cx={254} cy={158} rx={11} ry={6} fill="#f7a8b8" opacity={0.7} />
      <Cloud x={62} y={236} s={0.9} fill="#a9bdd6" />
      <Cloud x={60} y={232} s={0.9} />
      <Cloud x={344} y={42} s={0.7} fill="#a9bdd6" />
      <Cloud x={342} y={38} s={0.7} />
    </Frame>
  ),

  ba: () => (
    <Frame>
      <Sun x={50} y={44} r={18} />
      <At x={200} y={136} s={1.15}>
        <DinoG look={SPINO} x={100} y={100} />
        <path d="M104 106 L124 106 L114 118 Z" fill="#e8574f" stroke={INK} strokeOpacity={0.3} strokeWidth={1.5} />
        <path d="M114 116 L102 154 L114 168 L126 154 Z" fill="#e8574f" stroke={INK} strokeOpacity={0.3} strokeWidth={1.5} />
        <path d="M136 96 q11 -12 22 -1 q9 -11 22 1 q-6 14 -22 6 q-14 9 -22 -6z" fill={INK} />
      </At>
      <path d="M58 236 l8 -4 M78 230 l8 -4 M98 236 l8 -4" stroke="#6a8a4a" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
    </Frame>
  ),
  ma: () => (
    <Frame sky={['#ffd6e6', '#fff4f0']}>
      <At x={190} y={140} s={1.05}>
        <DinoG look={OVI} x={100} y={100} />
        <g fill="#e8577f">
          <path d="M120 50 L98 36 L100 62 Z" />
          <path d="M120 50 L142 34 L142 62 Z" />
          <circle cx={120} cy={50} r={7} />
        </g>
        <path d="M124 62 l-3 -7 M131 60 l0 -8 M138 62 l3 -7" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
        {[[96, 104], [104, 110], [113, 113], [122, 112], [131, 108]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r={3.6} fill="#fff" stroke="#e8c8d8" />)}
        <path d="M138 132 Q146 116 154 132" stroke="#b5527f" strokeWidth={3.5} fill="none" />
        <rect x={132} y={132} width={30} height={24} rx={6} fill="#e8577f" stroke={INK} strokeOpacity={0.3} strokeWidth={1.5} />
        <circle cx={147} cy={142} r={3} fill="#ffd34d" />
        <path d="M150 104 q6 4 12 0" stroke="#e8577f" strokeWidth={4} fill="none" strokeLinecap="round" />
      </At>
    </Frame>
  ),
  wo: () => (
    <Frame>
      <Cloud x={330} y={50} s={0.7} />
      <At x={200} y={130} s={1.2}>
        <DinoG look={MASCOT} x={100} y={100} />
        <circle cx={108} cy={150} r={12} fill="#fff6a8" opacity={0.9} />
        <path d="M126 118 Q146 132 132 146" stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M126 118 Q146 132 132 146" stroke={MASCOT.color} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx={120} cy={148} rx={16} ry={11} fill={MASCOT.color} stroke={INK} strokeWidth={2.5} />
        <path d="M92 132 q-8 18 0 36 M80 124 q-12 26 0 52" stroke="#ffc93c" strokeWidth={4} fill="none" strokeLinecap="round" />
      </At>
      <g transform="translate(86 62)">
        <path d="M-50 -40 h100 a14 14 0 0 1 14 14 v52 a14 14 0 0 1 -14 14 h-18 l6 18 l-26 -18 h-62 a14 14 0 0 1 -14 -14 v-52 a14 14 0 0 1 14 -14z" fill="#fff" />
        <DinoG look={MASCOT} x={0} y={-2} scale={0.36} />
      </g>
      <Sparkles pts={[[34, 170], [310, 110], [100, 190]]} />
    </Frame>
  ),
  jia: () => (
    <Frame sky={['#ffb98a', '#ffe9cf']}>
      <path d="M200 226 Q230 244 260 262 H330 Q290 244 236 226Z" fill="#e8cf9c" />
      <g transform="translate(206 230) scale(1.2)">
        <rect x={34} y={-140} width={18} height={40} fill="#b8543f" />
        <circle cx={46} cy={-152} r={8} fill="#fff" opacity={0.7} />
        <circle cx={56} cy={-166} r={10} fill="#fff" opacity={0.5} />
        <rect x={-60} y={-80} width={120} height={80} rx={8} fill="#f6e2c0" />
        <path d="M-78 -76 L0 -140 L78 -76 Z" fill="#e8705a" />
        <rect x={-16} y={-46} width={32} height={46} rx={14} fill="#a0703f" />
        <rect x={-50} y={-66} width={24} height={20} rx={4} fill="#ffe27a" />
        <rect x={26} y={-66} width={24} height={20} rx={4} fill="#ffe27a" />
      </g>
    </Frame>
  ),
  ni: () => (
    <Frame>
      <ellipse cx={300} cy={162} rx={70} ry={64} fill="#fff6a8" opacity={0.75} />
      <At x={104} y={160} s={0.72}>
        <DinoG look={NI_POINTER} x={100} y={100} />
        <PointingArm pts="M124 124 Q160 130 190 120" hand={[196, 118]} tip={[226, 114]} color={NI_POINTER.color} />
      </At>
      <DinoG look={NI_TARGET} x={296} y={160} scale={0.72} flip />
      <g transform="translate(118 50)">
        <path d="M-50 -38 h100 a14 14 0 0 1 14 14 v48 a14 14 0 0 1 -14 14 h-62 l-14 18 l2 -18 h-26 a14 14 0 0 1 -14 -14 v-48 a14 14 0 0 1 14 -14z" fill="#fff" />
        <DinoG look={NI_TARGET} x={0} y={-4} scale={0.32} flip />
      </g>
    </Frame>
  ),

  tou: () => (
    <Frame sky={['#ffd9b0', '#fff3e0']}>
      <Glow x={240} y={152} rx={78} ry={66} />
      <DinoG look={PACHY} x={190} y={190} scale={1.5} />
      <circle cx={240} cy={72} r={18} fill="#e8574f" />
      <path d="M240 55 q2 -10 10 -12" stroke="#7a4a26" strokeWidth={3} fill="none" strokeLinecap="round" />
      <Leaf x={254} y={48} s={0.6} rot={-20} />
      <g stroke="#e07a2a" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M330 92 Q358 130 330 168" />
        <path d="M322 98 L330 92 L337 100 M322 162 L330 168 L337 160" />
      </g>
    </Frame>
  ),
  er3: () => (
    <Frame sky={['#ffe4c4', '#fff6ea']} ground={null}>
      <Glow x={292} y={140} rx={66} ry={84} />
      <path d="M262 74 Q320 50 344 100 Q362 146 330 182 Q314 200 312 222 Q306 246 282 242 Q262 238 266 214" fill="#f6c4a0" stroke="#d98f6a" strokeWidth={5} strokeLinejoin="round" />
      <path d="M284 96 Q326 88 328 132 Q328 162 306 176 Q296 184 296 200" stroke="#d98f6a" strokeWidth={6} fill="none" strokeLinecap="round" />
      <ellipse cx={288} cy={146} rx={12} ry={16} fill="#c97a58" />
      {[[70, 70, -12], [120, 120, 8], [56, 170, -6], [170, 80, 10]].map(([nx, ny, rot]) => (
        <g key={nx} transform={`translate(${nx} ${ny}) rotate(${rot})`} fill="#7b5cd6">
          <ellipse cx={0} cy={0} rx={10} ry={8} transform="rotate(-20)" />
          <rect x={7} y={-38} width={4} height={38} />
          <path d="M11 -38 q14 6 12 22 q-4 -10 -12 -12Z" />
        </g>
      ))}
      <path d="M90 140 Q170 150 250 146" stroke="#7b5cd6" strokeWidth={3} strokeDasharray="4 8" fill="none" strokeLinecap="round" />
      <path d="M216 120 q12 26 0 52 M234 108 q18 38 0 76" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
    </Frame>
  ),
  ya: () => (
    <Frame sky={['#cdeffd', '#f2fbff']} ground={null}>
      <rect x={-20} y={-20} width={440} height={300} fill="#7cc576" />
      <g transform="translate(200 150) scale(1.3) translate(-200 -170)">
      <rect x={96} y={96} width={208} height={150} rx={50} fill="#8a2f3a" />
      <ellipse cx={200} cy={222} rx={70} ry={22} fill="#e8798a" />
      {[112, 148, 184, 220, 256].map((tx) => <rect key={tx} x={tx} y={96} width={32} height={40} rx={8} fill="#fff" stroke="#e0e8ee" strokeWidth={2} />)}
      {[130, 168, 206, 244].map((tx) => <rect key={tx} x={tx} y={204} width={28} height={36} rx={8} fill="#fff" stroke="#e0e8ee" strokeWidth={2} />)}
      <g transform="translate(300 160) rotate(-18)">
        <rect x={0} y={-9} width={120} height={18} rx={9} fill="#4a86c8" />
        <rect x={-36} y={-10} width={40} height={14} rx={4} fill="#4a86c8" />
        {[-32, -24, -16, -8].map((bx) => <rect key={bx} x={bx} y={-28} width={6} height={20} rx={2} fill="#fff" />)}
      </g>
      <Bubbles pts={[[268, 126, 10], [286, 112, 7], [254, 108, 6], [276, 146, 6], [300, 128, 8]]} />
      <Sparkles pts={[[166, 110], [236, 214]]} />
      </g>
    </Frame>
  ),
  zu: () => (
    <Frame>
      <g stroke="#fff" strokeWidth={4} fill="none">
        <path d="M330 220 V150 H392 V220" />
        <path d="M340 150 V220 M352 150 V220 M364 150 V220 M376 150 V220 M330 170 H392 M330 190 H392" strokeWidth={1.5} opacity={0.8} />
      </g>
      {[[40, 236, 80], [70, 226, 100], [100, 236, 80]].map(([fx, fy, rot]) => <Footprint key={fx} x={fx} y={fy} rot={rot} />)}
      <Glow x={222} y={196} rx={30} ry={22} />
      <DinoG look={{ ...DEINO, pose: 'kick' }} x={170} y={140} scale={0.9} />
      <SoccerBall x={266} y={196} r={20} />
      <path d="M294 186 h22 M296 198 h28 M294 210 h20" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
    </Frame>
  ),
  xin: () => (
    <Frame sky={['#ffd6e6', '#fff4f0']}>
      <DinoG look={DUCK} x={186} y={112} scale={0.95} />
      <path d="M0 196 Q200 180 400 198 V260 H0Z" fill="#a8d98a" />
      <Heart x={204} y={184} s={108} />
      <path d="M172 164 q10 -14 22 -8" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7} />
      {[154, 254].map((hx) => <ellipse key={hx} cx={hx} cy={170} rx={14} ry={10} fill={DUCK.color} stroke={INK} strokeOpacity={0.2} strokeWidth={2} />)}
      <Heart x={70} y={70} s={34} fill="#ff8fa3" />
      <Heart x={330} y={56} s={40} fill="#ff8fa3" />
      <Heart x={350} y={150} s={24} fill="#ffb3c2" />
      <Heart x={50} y={160} s={26} fill="#ffb3c2" />
    </Frame>
  ),

  yu3: () => (
    <Frame sky={['#7d8ca3', '#c9d3df']} ground="#7fae6a">
      <Cloud x={90} y={40} s={1.6} fill="#5f6b80" />
      <Cloud x={250} y={30} s={1.8} fill="#6b778c" />
      <Cloud x={370} y={48} s={1.2} fill="#5f6b80" />
      {[...Array(44)].map((_, i) => {
        const rx = 10 + ((i * 53) % 384);
        const ry = 66 + ((i * 37) % 140);
        return rx > 166 && rx < 350 && ry > 90 ? null : <path key={i} d={`M${rx} ${ry} q-6 13 0 18 q6 -5 0 -18Z`} fill="#d6eeff" stroke="#6fb4e8" strokeWidth={1.5} />;
      })}
      <g>
        <path d="M258 160 V96" stroke="#4f9a4a" strokeWidth={6} strokeLinecap="round" />
        <path d="M170 104 Q256 30 344 104 Q300 92 258 100 Q216 92 170 104Z" fill="#5fae4f" />
        <path d="M258 52 V100 M258 70 L222 90 M258 70 L294 90" stroke="#4a8a3e" strokeWidth={3} fill="none" />
      </g>
      <DinoG look={IGUANO} x={250} y={170} scale={0.6} />
      {[[80, 228], [340, 232], [180, 240]].map(([px, py]) => (
        <g key={px}>
          <ellipse cx={px} cy={py} rx={34} ry={8} fill="#8fc8f0" />
          <ellipse cx={px} cy={py} rx={18} ry={4} fill="none" stroke="#fff" strokeWidth={2} />
        </g>
      ))}
    </Frame>
  ),
  feng: () => (
    <Frame sky={['#8fd0f8', '#eef8ff']}>
      {[[40, 60], [20, 120], [60, 170]].map(([wx, wy]) => (
        <path key={wy} d={`M${wx} ${wy} q60 -24 120 0 t120 0 q20 10 8 22 q-12 6 -16 -6`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.95} />
      ))}
      <g transform="translate(80 222)">
        <path d="M0 0 Q-4 -50 20 -96 Q32 -116 50 -124" stroke="#a0703f" strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M26 -104 L64 -96 M14 -80 L44 -64" stroke="#a0703f" strokeWidth={6} strokeLinecap="round" />
        <ellipse cx={66} cy={-122} rx={58} ry={26} fill="#5fae4f" transform="rotate(14 66 -122)" />
        <ellipse cx={86} cy={-96} rx={40} ry={18} fill="#6cbc5a" transform="rotate(18 86 -96)" />
      </g>
      <Leaf x={190} y={50} rot={-10} />
      <Leaf x={300} y={110} s={0.9} rot={20} c="#8fca6a" />
      <Leaf x={220} y={150} s={0.8} rot={-30} c="#f2b84a" />
      <Leaf x={360} y={170} s={0.8} rot={10} />
      <DinoG look={PROTO} x={260} y={180} scale={0.55} />
      <path d="M290 132 Q300 90 330 70" stroke="#fff" strokeWidth={3} strokeDasharray="5 7" fill="none" />
      <Hat x={342} y={58} rot={30} />
    </Frame>
  ),
  hua: () => (
    <Frame sky={['#bfe6ff', '#fff6e0']} ground="#9bd47a">
      <path d="M0 150 Q120 110 260 140 T400 130 V260 H0Z" fill="#8fca6a" />
      {[...Array(36)].map((_, i) => {
        const fx = 12 + ((i * 47) % 380);
        const fy = 150 + ((i * 29) % 100);
        return <Flower key={i} x={fx} y={fy} c={['#ff8fa3', '#ffd34d', '#b27be0', '#ff7a5c', '#fff'][i % 5]} />;
      })}
      <BigFlower x={230} y={240} />
      <DinoG look={TRIKE_PINK} x={130} y={140} scale={0.7} />
      <path d="M200 92 q8 -6 14 0 M204 80 q10 -8 18 0" stroke="#e07a2a" strokeWidth={3} fill="none" strokeLinecap="round" />
    </Frame>
  ),
  niao: () => (
    <Frame sky={['#bfe6ff', '#fdf6e3']}>
      <path d="M-10 70 Q80 60 150 82" stroke="#a0703f" strokeWidth={12} fill="none" strokeLinecap="round" />
      <Leaf x={40} y={56} rot={-30} c="#5fae4f" />
      <Leaf x={140} y={66} rot={-40} c="#5fae4f" />
      <g transform="translate(90 74)">
        <path d="M-40 -6 Q-36 22 0 24 Q36 22 40 -6Z" fill="#b88a5a" />
        <path d="M-38 0 Q0 12 38 0 M-34 10 Q0 20 34 10" stroke="#8a5a32" strokeWidth={2.5} fill="none" />
        {[-18, 16].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy={-12} r={11} fill="#ffd34d" />
            <path d={`M${cx - 6} -24 L${cx} -36 L${cx + 6} -24 Z`} fill="#f29a2a" />
            <circle cx={cx - 4} cy={-14} r={2} fill={INK} />
          </g>
        ))}
      </g>
      <DinoG look={PARA_GREEN} x={270} y={170} scale={0.72} />
      <Bird x={286} y={106} s={1.2} c="#e8574f" />
    </Frame>
  ),
  chong: () => (
    <Frame sky={['#d7f2d0', '#f6fbe8']}>
      <g transform="translate(170 190) rotate(-8)">
        <path d="M-150 0 Q-40 -110 150 -10 Q-20 90 -150 0Z" fill="#6cbc5a" />
        <path d="M-150 0 Q0 -20 150 -10 M-80 -6 L-40 -50 M-20 -12 L20 -58 M40 -12 L80 -44 M-60 -4 L-30 30 M10 -12 L40 26" stroke="#4f9a4a" strokeWidth={3} fill="none" />
      </g>
      <g>
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={90 + i * 24} cy={160 - Math.sin(i * 0.9) * 10} r={16} fill={i % 2 ? '#8ad45a' : '#a0e070'} stroke="#5a9a3a" strokeWidth={2} />)}
        <circle cx={226} cy={150} r={20} fill="#a0e070" stroke="#5a9a3a" strokeWidth={2} />
        <circle cx={232} cy={144} r={4} fill={INK} />
        <path d="M222 132 q-4 -16 -12 -18 M234 132 q4 -16 14 -16" stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round" />
        <path d="M226 160 q6 4 12 0" stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round" />
      </g>
      <g transform="translate(110 210)">
        <ellipse cx={0} cy={0} rx={16} ry={13} fill="#e8463c" />
        <path d="M0 -13 V13" stroke={INK} strokeWidth={2} />
        <circle cx={0} cy={-14} r={7} fill={INK} />
        {[[-7, -4], [7, -4], [-8, 6], [8, 6]].map(([sx, sy]) => <circle key={`${sx}${sy}`} cx={sx} cy={sy} r={3} fill={INK} />)}
      </g>
      <DinoG look={RAPTOR} x={330} y={150} scale={0.6} flip />
      <g>
        <circle cx={226} cy={152} r={44} fill="#fff" opacity={0.2} />
        <circle cx={226} cy={152} r={44} fill="none" stroke="#8a5a32" strokeWidth={7} />
        <path d="M258 182 L290 168" stroke="#8a5a32" strokeWidth={12} strokeLinecap="round" />
      </g>
    </Frame>
  ),

  xue: () => (
    <Frame sky={['#9fb4d4', '#dfe8f5']} ground="#f4f8ff">
      {[...Array(30)].map((_, i) => <circle key={i} cx={14 + ((i * 97) % 376)} cy={12 + ((i * 71) % 176)} r={4 + (i % 3) * 2} fill="#fff" />)}
      <g transform="translate(110 0)">
        <circle cx={0} cy={196} r={36} fill="#fff" stroke="#d8e4f2" strokeWidth={2} />
        <circle cx={0} cy={140} r={26} fill="#fff" stroke="#d8e4f2" strokeWidth={2} />
        <circle cx={-9} cy={134} r={3.5} fill={INK} />
        <circle cx={9} cy={134} r={3.5} fill={INK} />
        <path d="M0 142 L22 146 L0 148Z" fill="#f29a2a" />
        <path d="M-24 160 Q0 172 24 160" stroke="#e8574f" strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M-34 190 L-64 166 M34 190 L64 168" stroke="#8a5a32" strokeWidth={4} strokeLinecap="round" />
        {[186, 204].map((by) => <circle key={by} cx={0} cy={by} r={4} fill="#4a86c8" />)}
      </g>
      <DinoG look={{ ...CORY, mouth: 'open' }} x={282} y={160} scale={0.75} />
      <ellipse cx={318} cy={152} rx={6} ry={8} fill="#ff8fa3" />
    </Frame>
  ),
  bing: () => (
    <Frame sky={['#8fd0f8', '#eef8ff']} ground="#8fd0ee">
      <Sun x={350} y={46} r={22} />
      <ellipse cx={200} cy={226} rx={210} ry={44} fill="#6cc0ea" />
      <path d="M40 220 L90 230 L120 214 M260 232 L300 222 L340 236" stroke="#fff" strokeWidth={3} fill="none" opacity={0.9} />
      <path d="M60 240 h60 M250 214 h50" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
      <IceCube x={70} y={150} s={1.4} />
      <IceCube x={130} y={176} s={1} />
      <IceCube x={340} y={166} s={1.2} />
      <Sparkles pts={[[54, 112], [118, 150], [360, 128]]} />
      <DinoG look={PACHY} x={226} y={150} scale={0.6} />
      <path d="M162 196 h-30 M166 208 h-40" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
    </Frame>
  ),
  yu2: () => (
    <Frame sky={['#bfe6ff', '#f2fbff']} ground={null}>
      <path d="M0 86 Q100 76 200 88 T400 82 V260 H0Z" fill="#4fb0e0" />
      <path d="M0 140 Q100 130 200 142 T400 136 V260 H0Z" fill="#3a9ad0" opacity={0.6} />
      <path d="M0 86 Q40 60 90 70 L120 86Z" fill="#a8d98a" />
      <DinoG look={SPINO} x={50} y={50} scale={0.38} />
      <Fish x={150} y={150} s={1.3} />
      <Fish x={280} y={120} s={1.1} c="#ffd34d" flip />
      <Fish x={250} y={210} s={1} c="#ff8fa3" />
      <Bubbles pts={[[192, 130, 6], [200, 112, 5], [206, 96, 4], [240, 104, 5], [236, 88, 3.5], [292, 190, 5], [300, 172, 4]]} />
      {[60, 340].map((wx) => <path key={wx} d={`M${wx} 260 q-10 -30 0 -50 q10 -20 0 -40`} stroke="#3a8a5a" strokeWidth={6} fill="none" strokeLinecap="round" />)}
    </Frame>
  ),
  bei: () => (
    <Frame sky={['#bfe6ff', '#fff6e0']} ground={null}>
      <path d="M0 96 H400 V140 H0Z" fill="#4fb0e0" />
      <path d="M0 132 Q50 122 100 132 T200 132 T300 132 T400 132 V260 H0Z" fill="#f6dba0" />
      <path d="M0 132 Q50 122 100 132 T200 132 T300 132 T400 132" stroke="#fff" strokeWidth={5} fill="none" />
      <Scallop x={70} y={210} s={1.3} />
      <Scallop x={170} y={236} s={1} c="#ffb86a" rot={-15} />
      <Conch x={340} y={224} s={1.4} rot={-10} />
      <Scallop x={380} y={170} s={0.8} c="#c8a2e8" rot={20} />
      <Conch x={40} y={160} s={0.9} rot={20} />
      <DinoG look={OVI} x={250} y={160} scale={0.65} />
      <Scallop x={296} y={142} s={1.3} c="#ff9fa8" rot={10} />
      <Sparkles pts={[[300, 98], [96, 182]]} />
    </Frame>
  ),
  shi: () => (
    <Frame sky={['#bfe6ff', '#f2fbff']} ground={null}>
      <path d="M0 110 H400 V150 H0Z" fill="#4fb0e0" />
      <path d="M0 146 Q200 130 400 148 V260 H0Z" fill="#8f877a" />
      <Boulder x={110} y={250} w={190} h={150} c="#8c959e" />
      <Boulder x={330} y={256} w={150} h={96} c="#9aa3ab" flip />
      <Boulder x={236} y={258} w={90} h={60} c="#a9b1b8" />
      <DinoG look={ANKY_RUST} x={324} y={122} scale={0.5} flip />
    </Frame>
  ),

  fei: () => (
    <Frame sky={['#6fb8f0', '#e4f4ff']} ground={null}>
      <path d="M0 226 Q200 216 400 228 V260 H0Z" fill="#3a9ad0" />
      <ellipse cx={190} cy={238} rx={50} ry={6} fill="#1e5a80" opacity={0.3} />
      <Cloud x={70} y={60} s={0.7} />
      <g transform="translate(330 50) rotate(-12)">
        <ellipse cx={0} cy={0} rx={30} ry={7} fill="#fff" />
        <path d="M-6 0 L-14 -18 L2 -2 Z M-6 2 L-14 18 L2 2 Z M-26 0 L-34 -10 L-22 -2Z" fill="#e8574f" />
      </g>
      <DinoG look={PTERO_CORAL} x={196} y={104} scale={0.95} />
      {[[96, 150], [120, 172], [150, 188]].map(([lx, ly]) => <path key={lx} d={`M${lx} ${ly} l-40 26`} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.9} />)}
      <path d="M90 90 q-10 -14 -4 -30 M302 90 q10 -14 4 -30" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
    </Frame>
  ),
  zhan: () => (
    <Frame sky={['#cdeaf8', '#f4fbff']} ground="#e8f3fa">
      <path d="M30 34 V224" stroke="#ffc93c" strokeWidth={5} strokeDasharray="10 8" strokeLinecap="round" />
      <path d="M20 44 L30 30 L40 44 M20 214 L30 228 L40 214" stroke="#ffc93c" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Penguin x={84} y={226} s={1} />
      <Penguin x={150} y={226} s={1} />
      <DinoG look={THERIZINO} x={276} y={136} scale={0.95} />
    </Frame>
  ),
  zuo: () => (
    <Frame sky={['#cdeaf8', '#f4fbff']} ground="#e8f3fa">
      <path d="M96 226 Q90 170 150 166 Q206 166 208 226Z" fill="#9aa3ab" />
      <path d="M118 182 Q150 172 186 180" stroke="#fff" strokeWidth={5} fill="none" opacity={0.3} strokeLinecap="round" />
      <DinoG look={{ ...DUCK, pose: 'sit' }} x={176} y={110} scale={1.05} />
    </Frame>
  ),
  chi: () => (
    <Frame sky={['#cdeaf8', '#f4fbff']} ground={null}>
      <path d="M0 200 Q200 190 400 202 V260 H0Z" fill="#4fb0e0" />
      <path d="M40 214 Q200 170 360 214 Q200 236 40 214Z" fill="#f0f8ff" />
      <g transform="rotate(14 180 200)">
        <Seal x={180} y={190} s={1.2} />
        <g transform="translate(298 120) rotate(-25)">
          <path d="M14 0 L30 -12 L26 0 L30 12Z" fill="#ff9a3c" />
          <ellipse cx={0} cy={0} rx={18} ry={9} fill="#ff9a3c" />
        </g>
        <ellipse cx={278} cy={130} rx={22} ry={14} fill="#8a2f3a" />
      </g>
      <Sparkles pts={[[340, 90], [330, 150], [250, 80]]} />
    </Frame>
  ),
  kan: () => (
    <Frame sky={['#9fd4f5', '#eef8ff']} ground={null}>
      <path d="M0 150 H400 V260 H0Z" fill="#4fb0e0" />
      <path d="M220 150 L250 112 L282 150Z" fill="#fff" stroke="#bfe4f5" strokeWidth={2} />
      <path d="M330 140 h44 l-8 12 h-28z" fill="#e8574f" />
      <path d="M352 140 V112 L372 134 Z" fill="#fff" />
      <DinoG look={{ ...PARA, pose: 'look' }} x={50} y={212} scale={2.1} />
      <path d="M138 148 Q240 128 328 136" stroke="#fff" strokeWidth={4} strokeDasharray="8 10" fill="none" strokeLinecap="round" />
    </Frame>
  ),

  ma3: () => (
    <Frame sky={['#bfe6ff', '#fff6e0']}>
      <path d="M-20 250 Q200 200 420 236" stroke="#e8cf9c" strokeWidth={30} fill="none" />
      {[[70, 214, 16], [44, 206, 11], [96, 222, 10]].map(([dx, dy, r]) => <circle key={dx} cx={dx} cy={dy} r={r} fill="#e8d9b8" opacity={0.9} />)}
      <Horse x={210} y={140} s={1.05} />
      <path d="M86 116 h-34 M90 132 h-50 M86 148 h-30" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
    </Frame>
  ),
  yang: () => (
    <Frame sky={['#bfe6ff', '#fdf6e3']}>
      <path d="M40 260 Q60 190 160 186 Q260 186 280 260Z" fill="#a9b1b8" />
      <Goat x={150} y={140} s={1.1} />
      <path d="M262 92 q12 12 0 24 M276 82 q20 22 0 44 M290 72 q28 32 0 64" stroke="#e07a2a" strokeWidth={4} fill="none" strokeLinecap="round" />
    </Frame>
  ),
  cao: () => (
    <Frame sky={['#ffe9b8', '#fffaf0']} ground={null}>
      <path d="M0 230 H400 V260 H0Z" fill="#4f9a4a" />
      <DinoG look={STEGO_GOLD} x={240} y={186} scale={0.55} flip />
      {BLADES.map(({ x: gx, h, lean }, i) => (
        <path key={i} d={`M${gx - 6} 240 Q${gx + lean / 2} ${240 - h / 2} ${gx + lean} ${240 - h} Q${gx + 2 + lean / 3} ${240 - h / 2} ${gx + 6} 240Z`} fill={['#5fae4f', '#7cc576', '#4f9a4a', '#8fd06a'][i % 4]} />
      ))}
    </Frame>
  ),
  xing: () => (
    <Frame night ground="#33405f">
      {[...Array(34)].map((_, i) => {
        const sx = 12 + ((i * 71) % 380);
        const sy = 10 + ((i * 43) % 170);
        return i % 3 ? <circle key={i} cx={sx} cy={sy} r={2 + (i % 2)} fill="#fff6c8" /> : <Star key={i} x={sx} y={sy} r={6 + (i % 4) * 2} />;
      })}
      <path d="M300 40 L250 70" stroke="#fff6c8" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
      <Star x={302} y={38} r={7} />
      <DinoG look={BRACHIO_SKY} x={90} y={196} scale={0.45} />
    </Frame>
  ),
  tian2: () => (
    <Frame sky={['#bfe6ff', '#fdf6e3']} ground="#a8d98a">
      <path d="M96 112 H304 L352 244 H48 Z" fill="#9a6a3a" stroke="#e8cf9c" strokeWidth={12} strokeLinejoin="round" />
      <path d="M200 112 V244 M72 178 H328" stroke="#e8cf9c" strokeWidth={12} />
      {[124, 152, 180].map((cx) => <circle key={cx} cx={cx} cy={146} r={9} fill="#f4eec0" stroke="#d8cc8a" strokeWidth={2} />)}
      {[226, 252, 278].map((cx) => <circle key={cx} cx={cx} cy={148} r={9} fill="#e8463c" stroke="#b8302a" strokeWidth={2} />)}
      {[118, 150, 182].map((cx) => <ellipse key={cx} cx={cx} cy={212} rx={12} ry={10} fill="#f29a2a" stroke="#d47a1a" strokeWidth={2} />)}
      {[228, 258, 288].map((cx) => <ellipse key={cx} cx={cx} cy={212} rx={9} ry={13} fill="#8a4fb8" stroke="#6a3a92" strokeWidth={2} />)}
      <DinoG look={IGUANO} x={366} y={156} scale={0.42} flip />
      <g transform="translate(330 150)">
        <rect x={-14} y={-10} width={24} height={20} rx={4} fill="#5a9a7a" />
        <path d="M-14 -4 L-30 -16" stroke="#5a9a7a" strokeWidth={5} strokeLinecap="round" />
        {[[-34, -8], [-38, 2], [-30, 8]].map(([dx, dy]) => <path key={dx * dy} d={`M${dx} ${dy} q-3 6 0 8 q3 -2 0 -8Z`} fill="#8fc8f0" />)}
      </g>
    </Frame>
  ),

  yi: () => (
    <Frame sky={['#ffe9c8', '#fffaf0']} flat>
      <Glow x={200} y={148} rx={70} ry={74} />
      <ellipse cx={200} cy={150} rx={44} ry={56} fill="#f6efd8" stroke="#e0d4b0" strokeWidth={3} />
      <ellipse cx={186} cy={128} rx={10} ry={16} fill="#fff" opacity={0.7} />
      <path d="M120 176 Q200 236 280 176 Q290 204 260 220 Q200 240 140 220 Q110 204 120 176Z" fill="#b88a5a" />
      <path d="M126 186 Q200 236 274 186 M134 200 Q200 240 266 200 M118 178 l20 18 M150 196 l24 20 M196 206 l20 18 M240 194 l20 18 M280 178 l-18 20" stroke="#8a5a32" strokeWidth={3} fill="none" strokeLinecap="round" />
    </Frame>
  ),
  er4: () => (
    <Frame sky={['#dff3ff', '#fffaf0']} flat>
      {[110, 290].map((ex, i) => <DinoG key={ex} look={{ ...DUCK_PINK, mouth: 'open' }} x={ex} y={136} scale={0.85} flip={i === 0} />)}
    </Frame>
  ),
  san: () => (
    <Frame sky={['#e4f4d8', '#fbfff2']} ground={null}>
      <path d="M50 220 Q50 40 200 40 Q350 40 350 220Z" fill="#f7da8a" />
      <ellipse cx={200} cy={180} rx={104} ry={84} fill="#7cc576" />
      {[[136, 132, -24], [200, 118, 0], [264, 132, 24]].map(([hx, hy, rot]) => (
        <g key={hx} transform={`translate(${hx} ${hy}) rotate(${rot})`}>
          <path d="M-20 0 Q-8 -70 0 -96 Q8 -70 20 0Z" fill="#fff6a8" opacity={0.6} transform="scale(1.3)" />
          <path d="M-14 0 Q-6 -66 0 -88 Q6 -66 14 0Z" fill="#fff8e6" stroke="#c8b890" strokeWidth={2.5} />
        </g>
      ))}
      {[156, 244].map((ex) => (
        <g key={ex}>
          <circle cx={ex} cy={168} r={5} fill={INK} />
        </g>
      ))}
      <path d="M170 232 Q200 250 230 232" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
    </Frame>
  ),
  si: () => (
    <Frame sky={['#dff3ff', '#fffaf0']} flat>
      {[52, 128, 204, 280].map((lx) => (
        <g key={lx}>
          <Glow x={lx} y={236} rx={32} ry={9} c="#ffc93c" o={0.8} />
          <path d={`M${lx - 34} 90 Q${lx - 30} 150 ${lx - 22} 180 L${lx - 26} 226 Q${lx} 240 ${lx + 26} 226 L${lx + 22} 180 Q${lx + 30} 150 ${lx + 34} 90Z`} fill="#86b06f" />
          <path d={`M${lx - 24} 226 Q${lx} 236 ${lx + 24} 226`} stroke="#5c8a48" strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      ))}
      <ellipse cx={166} cy={20} rx={220} ry={110} fill="#86b06f" />
    </Frame>
  ),
  wu: () => (
    <Frame night ground={null}>
      <path d="M0 220 Q200 200 400 222 V260 H0Z" fill="#33405f" />
      {[[60, 150], [126, 92], [200, 64], [274, 92], [340, 150]].map(([sx, sy]) => (
        <g key={sx}>
          <circle cx={sx} cy={sy} r={36} fill="#fff6c8" opacity={0.18} />
          <Star x={sx} y={sy} r={30} />
        </g>
      ))}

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
      <DinoG look={IGUANO} x={170} y={150} scale={0.95} />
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
      <DinoG look={BRACHIO_PINK} x={690} y={150} scale={0.85} flip />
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
