import { useId } from 'react';

export type Body = 'biped' | 'quad' | 'longneck' | 'flyer' | 'plesio' | 'mosa';
export type Feature =
  | 'horns3' | 'frill' | 'smallFrill' | 'plates' | 'tubeCrest' | 'dome' | 'sail' | 'club'
  | 'comb' | 'bill' | 'sickle' | 'bigClaws' | 'feathers' | 'armor' | 'beakCrest'
  | 'rainbow' | 'thumb' | 'teeth' | 'longTail' | 'sparkle' | 'bigHead' | 'tiny';

export type DinoLook = {
  body: Body;
  color: string;
  belly: string;
  accent: string;
  features?: Feature[];
  mouth?: 'smile' | 'open';
  /** Biped only: a posture other than standing. */
  pose?: 'kick' | 'sit' | 'look';
};

const DARK = '#3a2e2a';

function Eye({ x, y, r = 9 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#fff" />
      <circle cx={x + r * 0.25} cy={y + r * 0.1} r={r * 0.6} fill={DARK} />
      <circle cx={x + r * 0.45} cy={y - r * 0.2} r={r * 0.22} fill="#fff" />
    </g>
  );
}

function Mouth({ x, y, w, open, teeth }: { x: number; y: number; w: number; open?: boolean; teeth?: boolean }) {
  if (open) {
    return (
      <g>
        <path d={`M${x} ${y} Q${x + w / 2} ${y + w * 0.9} ${x + w} ${y} Z`} fill="#8a2f3a" />
        <ellipse cx={x + w / 2} cy={y + w * 0.32} rx={w * 0.22} ry={w * 0.12} fill="#e8798a" />
        {teeth && [0.2, 0.45, 0.7].map((t) => (
          <path key={t} d={`M${x + w * t} ${y} l${w * 0.06} ${w * 0.12} l${w * 0.06} ${-w * 0.12}Z`} fill="#fff" />
        ))}
      </g>
    );
  }
  return (
    <g>
      <path d={`M${x} ${y} Q${x + w / 2} ${y + w * 0.45} ${x + w} ${y - 2}`} stroke={DARK} strokeWidth={3} fill="none" strokeLinecap="round" />
      {teeth && [0.3, 0.6].map((t) => (
        <path key={t} d={`M${x + w * t} ${y + w * 0.12} l${w * 0.05} ${w * 0.1} l${w * 0.05} ${-w * 0.1}Z`} fill="#fff" />
      ))}
    </g>
  );
}

function Blush({ x, y }: { x: number; y: number }) {
  return <ellipse cx={x} cy={y} rx={7} ry={4.5} fill="#ff8fa3" opacity={0.45} />;
}

function Biped({ look, f }: { look: DinoLook; f: (k: Feature) => boolean }) {
  const { color: c, belly: b, accent: a } = look;
  const headR = f('bigHead') ? 1.15 : 1;
  const pose = look.pose;
  return (
    <g>
      {f('sail') && (
        <g>
          <path d="M58 118 Q62 48 92 58 Q118 44 132 108 Z" fill={a} stroke={DARK} strokeOpacity={0.15} strokeWidth={2} />
          {[72, 88, 104, 118].map((x) => <path key={x} d={`M${x} 112 L${x + 4} 62`} stroke={DARK} strokeOpacity={0.18} strokeWidth={2} />)}
        </g>
      )}
      <path d={f('longTail') ? 'M70 128 Q28 132 2 176 Q40 160 80 150 Z' : 'M70 128 Q32 138 14 172 Q42 160 80 150 Z'} fill={c} />
      {f('feathers') && <path d="M18 168 l-8 -6 l10 -2 l-6 -8 l12 3" fill={a} />}
      {pose !== 'sit' && <ellipse cx={82} cy={170} rx={14} ry={18} fill={c} style={{ filter: 'brightness(0.9)' }} />}
      {pose !== 'sit' && <ellipse cx={80} cy={186} rx={16} ry={6} fill={c} />}
      {!pose || pose === 'look' ? (
        <>
          <ellipse cx={116} cy={172} rx={15} ry={17} fill={c} />
          <ellipse cx={118} cy={187} rx={17} ry={6} fill={c} />
        </>
      ) : null}
      {f('sickle') && <path d="M126 184 q10 -14 2 -22 q2 12 -8 18z" fill="#fff" stroke={DARK} strokeWidth={1.5} />}
      <ellipse cx={98} cy={136} rx={40} ry={40} fill={c} />
      <ellipse cx={108} cy={144} rx={24} ry={28} fill={b} />
      {pose === 'kick' && (
        <g transform="rotate(-55 112 156)" stroke={DARK} strokeOpacity={0.2} strokeWidth={2}>
          <ellipse cx={112} cy={174} rx={15} ry={22} fill={c} />
          <ellipse cx={116} cy={196} rx={18} ry={7} fill={c} />
        </g>
      )}
      {pose === 'sit' &&
        [{ dx: 0, k: 0.9 }, { dx: 14, k: 1 }].map(({ dx, k }) => (
          <g key={dx} transform={`translate(${dx} ${dx / 3})`} fill={c} style={{ filter: `brightness(${k})` }} stroke={DARK} strokeOpacity={0.18} strokeWidth={2}>
            <ellipse cx={108} cy={164} rx={24} ry={13} />
            <rect x={118} y={164} width={18} height={42} rx={9} />
            <ellipse cx={133} cy={206} rx={14} ry={5.5} />
          </g>
        ))}
      {f('armor') && [70, 84, 98].map((x) => <circle key={x} cx={x} cy={104 + (x - 84) * (x - 84) * 0.01} r={6} fill={a} />)}
      {f('feathers') && <path d="M66 110 q-12 -6 -10 -18 q8 8 14 6 q-6 -10 0 -18 q6 12 12 12z" fill={a} />}
      {pose !== 'look' && (
        <g transform="rotate(25 132 128)">
          <ellipse cx={132} cy={128} rx={f('bigClaws') ? 14 : 10} ry={5.5} fill={c} />
          {f('bigClaws') && [0, 1, 2].map((i) => <path key={i} d={`M${144} ${124 + i * 4} q12 4 14 14`} stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />)}
          {f('thumb') && <path d="M140 122 l8 -9 l-2 11z" fill="#fff" stroke={DARK} strokeWidth={1} />}
        </g>
      )}
      <g transform={`translate(128 78) scale(${headR}) translate(-128 -78)`}>
        {f('tubeCrest') && <path d="M118 56 Q92 26 62 34" stroke={a} strokeWidth={14} strokeLinecap="round" fill="none" />}
        {f('comb') && <path d="M104 58 Q118 14 146 52 Z" fill={a} />}
        {f('beakCrest') && <path d="M120 54 Q126 18 146 50 Z" fill={a} />}
        {f('dome') && (
          <g>
            <ellipse cx={124} cy={54} rx={28} ry={18} fill={a} />
            {[104, 116, 132, 146].map((x) => <circle key={x} cx={x} cy={44 + Math.abs(x - 125) * 0.3} r={3.5} fill={b} />)}
          </g>
        )}
        <ellipse cx={126} cy={80} rx={36} ry={30} fill={c} />
        <ellipse cx={152} cy={90} rx={22} ry={17} fill={c} />
        {f('bill') && <ellipse cx={166} cy={94} rx={18} ry={9} fill={a} />}
        {f('feathers') && <path d="M100 66 q-10 -14 2 -22 q2 10 10 10z" fill={a} />}
        <Eye x={130} y={72} r={10} />
        <Blush x={142} y={94} />
        <circle cx={166} cy={83} r={2} fill={DARK} />
        {!f('bill') && <Mouth x={138} y={98} w={30} open={look.mouth === 'open'} teeth={f('teeth')} />}
      </g>
      {pose === 'look' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M116 126 Q180 122 180 88 Q180 64 150 58" stroke={DARK} strokeWidth={17} fill="none" />
          <path d="M116 126 Q180 122 180 88 Q180 64 150 58" stroke={c} strokeWidth={13} fill="none" />
          <g fill={c} stroke={DARK} strokeWidth={2.5}>
            <rect x={110} y={44} width={74} height={16} rx={8} transform="rotate(-6 147 52)" />
            <path d="M178 46 l8 -2 M180 52 l9 0" stroke={DARK} strokeWidth={2} />
            <ellipse cx={128} cy={62} rx={8} ry={6} />
          </g>
        </g>
      )}
    </g>
  );
}

function Quad({ look, f }: { look: DinoLook; f: (k: Feature) => boolean }) {
  const { color: c, belly: b, accent: a } = look;
  return (
    <g>
      {f('plates') && [44, 64, 84, 104, 124].map((x, i) => (
        <path key={x} d={`M${x - 11} ${100 - (i === 2 ? 4 : 0)} L${x} ${68 - (i % 2 ? 6 : 0) - (i === 2 ? 8 : 0)} L${x + 11} ${100 - (i === 2 ? 4 : 0)} Z`} fill={a} stroke={DARK} strokeOpacity={0.15} strokeWidth={2} strokeLinejoin="round" />
      ))}
      <path d="M50 118 Q18 122 6 150 Q34 146 60 138 Z" fill={c} />
      {f('club') && <ellipse cx={10} cy={148} rx={12} ry={10} fill={a} />}
      {f('plates') && <g fill="#fff">{[[8, 140], [16, 136]].map(([x, y]) => <path key={x} d={`M${x} ${y} l-6 -10 l10 4z`} />)}</g>}
      {[56, 128].map((x) => <rect key={x} x={x} y={136} width={22} height={44} rx={10} fill={c} style={{ filter: 'brightness(0.88)' }} />)}
      {[78, 148].map((x) => <rect key={x} x={x} y={138} width={22} height={46} rx={10} fill={c} />)}
      <ellipse cx={98} cy={118} rx={58} ry={36} fill={c} />
      <ellipse cx={104} cy={134} rx={42} ry={16} fill={b} />
      {f('armor') && (
        <g fill={a}>
          {[[60, 96], [80, 88], [100, 86], [120, 90], [70, 110], [92, 104], [114, 106]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={7} />)}
          {[44, 150].map((x) => <path key={x} d={`M${x} 112 l-8 4 l8 6z`} />)}
        </g>
      )}
      {(f('frill') || f('smallFrill')) && <ellipse cx={146} cy={102} rx={f('frill') ? 30 : 20} ry={f('frill') ? 32 : 22} fill={a} />}
      {f('frill') && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={146 + 28 * Math.cos(-2.4 + i * 0.6)} cy={102 + 30 * Math.sin(-2.4 + i * 0.6)} r={4} fill={b} />)}
      <ellipse cx={156} cy={116} rx={27} ry={23} fill={c} />
      <ellipse cx={174} cy={126} rx={15} ry={12} fill={c} />
      {f('horns3') && (
        <g fill="#fff8e6" stroke={DARK} strokeOpacity={0.3} strokeWidth={1.5}>
          <path d="M146 98 L138 70 L156 96 Z" />
          <path d="M164 98 L168 68 L174 100 Z" />
          <path d="M180 116 L188 100 L188 120 Z" />
        </g>
      )}
      {f('smallFrill') && <path d="M182 120 L194 124 L182 130Z" fill="#fff8e6" />}
      <Eye x={160} y={110} r={8.5} />
      <Blush x={170} y={130} />
      <Mouth x={166} y={134} w={22} open={look.mouth === 'open'} />
    </g>
  );
}

function LongNeck({ look, f }: { look: DinoLook; f: (k: Feature) => boolean }) {
  const { color: c, belly: b, accent: a } = look;
  const diplo = f('longTail');
  return (
    <g>
      <path d={diplo ? 'M44 136 Q10 140 0 120 Q14 160 52 156 Z' : 'M44 136 Q14 150 4 178 Q30 166 54 156 Z'} fill={c} />
      {[46, 104].map((x) => <rect key={x} x={x} y={150} width={20} height={36} rx={9} fill={c} style={{ filter: 'brightness(0.88)' }} />)}
      {[66, 122].map((x) => <rect key={x} x={x} y={152} width={20} height={36} rx={9} fill={c} />)}
      <ellipse cx={86} cy={142} rx={50} ry={32} fill={c} />
      <ellipse cx={92} cy={156} rx={34} ry={12} fill={b} />
      {[60, 76, 92].map((x) => <circle key={x} cx={x} cy={124} r={5} fill={a} opacity={0.7} />)}
      <path d={diplo ? 'M118 132 Q160 116 172 70' : 'M116 130 Q146 96 148 44'} stroke={c} strokeWidth={28} strokeLinecap="round" fill="none" />
      <path d={diplo ? 'M128 136 Q162 120 174 84' : 'M126 132 Q152 100 156 58'} stroke={b} strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.8} />
      <g transform={diplo ? 'translate(22 26)' : ''}>
        <ellipse cx={152} cy={40} rx={24} ry={17} fill={c} />
        <ellipse cx={170} cy={46} rx={14} ry={10} fill={c} />
        <Eye x={152} y={34} r={7.5} />
        <Blush x={162} y={50} />
        <Mouth x={162} y={52} w={18} />
      </g>
    </g>
  );
}

function Flyer({ look, f, gid }: { look: DinoLook; f: (k: Feature) => boolean; gid: string }) {
  const { color: c, belly: b, accent: a } = look;
  const wing = f('rainbow') ? `url(#${gid}-rb)` : a;
  return (
    <g>
      {f('rainbow') && (
        <defs>
          <linearGradient id={`${gid}-rb`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#ff9aa2" />
            <stop offset=".3" stopColor="#ffd59e" />
            <stop offset=".55" stopColor="#b5ead7" />
            <stop offset=".8" stopColor="#a0c4ff" />
            <stop offset="1" stopColor="#d7a6ff" />
          </linearGradient>
        </defs>
      )}
      <path d="M92 96 L8 64 Q22 92 18 118 Q50 108 86 128 Z" fill={wing} />
      <path d="M108 96 L192 64 Q178 92 182 118 Q150 108 114 128 Z" fill={wing} />
      <path d="M92 96 L8 64 M108 96 L192 64" stroke={DARK} strokeOpacity={0.2} strokeWidth={3} />
      <ellipse cx={100} cy={118} rx={24} ry={34} fill={c} />
      <ellipse cx={100} cy={126} rx={15} ry={22} fill={b} />
      {[88, 112].map((x) => <ellipse key={x} cx={x} cy={154} rx={7} ry={10} fill={c} />)}
      <path d="M90 58 L56 34 L96 72 Z" fill={a} />
      <ellipse cx={100} cy={72} rx={22} ry={19} fill={c} />
      <path d="M114 70 L158 80 L114 86 Z" fill="#ffd27a" />
      <Eye x={102} y={66} r={8} />
      <Blush x={92} y={80} />
      {f('sparkle') && ['M30 30', 'M170 30', 'M150 150', 'M40 150'].map((m, i) => (
        <path key={i} d={`${m} l4 -10 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4z`} fill="#fff6a8" />
      ))}
    </g>
  );
}

function Plesio({ look }: { look: DinoLook }) {
  const { color: c, belly: b, accent: a } = look;
  return (
    <g>
      <path d="M44 150 Q20 156 6 146 Q24 170 52 164 Z" fill={c} />
      <ellipse cx={58} cy={170} rx={22} ry={8} fill={a} transform="rotate(-20 58 170)" />
      <ellipse cx={86} cy={154} rx={46} ry={24} fill={c} />
      <ellipse cx={92} cy={164} rx={30} ry={10} fill={b} />
      <ellipse cx={110} cy={176} rx={24} ry={8} fill={a} transform="rotate(20 110 176)" />
      <path d="M118 146 Q156 112 146 60" stroke={c} strokeWidth={22} strokeLinecap="round" fill="none" />
      <ellipse cx={152} cy={54} rx={22} ry={15} fill={c} />
      <Eye x={152} y={48} r={7} />
      <Blush x={162} y={62} />
      <Mouth x={160} y={62} w={16} />
    </g>
  );
}

function Mosa({ look }: { look: DinoLook }) {
  const { color: c, belly: b, accent: a } = look;
  return (
    <g>
      <path d="M40 140 L4 112 L14 140 L4 168 Z" fill={a} />
      <ellipse cx={92} cy={140} rx={62} ry={26} fill={c} />
      <ellipse cx={100} cy={152} rx={44} ry={10} fill={b} />
      <path d="M70 118 l8 -12 l8 12 M94 116 l8 -12 l8 12" fill={a} />
      <ellipse cx={80} cy={170} rx={18} ry={7} fill={a} transform="rotate(20 80 170)" />
      <ellipse cx={128} cy={170} rx={18} ry={7} fill={a} transform="rotate(20 128 170)" />
      <ellipse cx={156} cy={128} rx={32} ry={22} fill={c} />
      <Eye x={158} y={118} r={8} />
      <Blush x={170} y={136} />
      <Mouth x={162} y={138} w={26} teeth />
    </g>
  );
}

export function DinoG({ look, x = 0, y = 0, scale = 1, flip = false }: { look: DinoLook; x?: number; y?: number; scale?: number; flip?: boolean }) {
  const gid = useId().replace(/:/g, '');
  const has = (k: Feature) => !!look.features?.includes(k);
  const sx = flip ? -scale : scale;
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} ${scale}) translate(-100 -100)`}>
      {look.body === 'biped' && <Biped look={look} f={has} />}
      {look.body === 'quad' && <Quad look={look} f={has} />}
      {look.body === 'longneck' && <LongNeck look={look} f={has} />}
      {look.body === 'flyer' && <Flyer look={look} f={has} gid={gid} />}
      {look.body === 'plesio' && <Plesio look={look} />}
      {look.body === 'mosa' && <Mosa look={look} />}
    </g>
  );
}

export function DinoArt({ look, className }: { look: DinoLook; className?: string }) {
  const water = look.body === 'plesio' || look.body === 'mosa';
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-hidden>
      <ellipse cx={100} cy={192} rx={70} ry={7} fill="#000" opacity={0.08} />
      {water && <path d="M0 176 q25 -10 50 0 t50 0 t50 0 t50 0 V200 H0Z" fill="#7cc4e8" opacity={0.6} />}
      <DinoG look={look} x={100} y={98} scale={look.features?.includes('tiny') ? 0.8 : 0.94} />
    </svg>
  );
}

export const MASCOT: DinoLook = { body: 'biped', color: '#f29a4a', belly: '#ffe2b8', accent: '#e07a2a', features: [] };
