type P = { size?: number };
const base = (size = 24) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true });

export const MapIcon = ({ size }: P) => (
  <svg {...base(size)}><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" /><path d="M9 4v14M15 6v14" /></svg>
);
export const SpeakerIcon = ({ size }: P) => (
  <svg {...base(size)}><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></svg>
);
export const SystemVoiceIcon = ({ size }: P) => (
  <svg {...base(size)}><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /></svg>
);
export const MuteIcon = ({ size }: P) => (
  <svg {...base(size)}><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" /><path d="m16 9 5 6M21 9l-5 6" /></svg>
);
export const ParentIcon = ({ size }: P) => (
  <svg {...base(size)}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
);
export const EyeIcon = ({ size }: P) => (
  <svg {...base(size)}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
);
export const EyeOffIcon = ({ size }: P) => (
  <svg {...base(size)}><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6" /></svg>
);
export const BulbIcon = ({ size }: P) => (
  <svg {...base(size)}><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z" fill="#ffe27a" /></svg>
);
export const ArrowRight = ({ size }: P) => (
  <svg {...base(size)} strokeWidth={3}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const ArrowLeft = ({ size }: P) => (
  <svg {...base(size)} strokeWidth={3}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
);
export const BookIcon = ({ size }: P) => (
  <svg {...base(size)}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 3v18" /></svg>
);
export const LockIcon = ({ size }: P) => (
  <svg {...base(size)}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
);
export const RepeatIcon = ({ size }: P) => (
  <svg {...base(size)}><path d="M17 2l4 4-4 4" /><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4" /><path d="M21 13v2a3 3 0 0 1-3 3H3" /></svg>
);
export const CloseIcon = ({ size }: P) => (
  <svg {...base(size)} strokeWidth={3}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
