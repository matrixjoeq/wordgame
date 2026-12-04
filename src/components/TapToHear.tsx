import { resumeAfterTap, useNeedsTap } from '../lib/audio';
import { SpeakerIcon } from './icons';

/** Shown when the browser refused to play a line without a fresh tap; the tap unlocks audio and replays it. */
export function TapToHear() {
  const needsTap = useNeedsTap();
  if (!needsTap) return null;
  return (
    <button
      className="tap-to-hear pop"
      onClick={(e) => {
        e.stopPropagation();
        resumeAfterTap();
      }}
      aria-label="点一下听声音"
    >
      <SpeakerIcon size={26} /> 点一下听声音
    </button>
  );
}
