import { useSyncExternalStore } from 'react';
import { speak, speechEpoch, stopSpeaking } from './audio';
import { getSave } from './save';

let caption: string | null = null;
const listeners = new Set<() => void>();
function setCaption(c: string | null) {
  caption = c;
  listeners.forEach((l) => l());
}

export function useCaption() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => caption,
  );
}

let seq = 0;
let skippedSeq = -1;
let wake: (() => void) | undefined;

// With the voice muted there is nothing to wait for, so give a parent time to read the caption aloud.
const readingMs = (text: string) => Math.min(6000, 1200 + text.length * 160);

/**
 * Say a guidance line and show it as a caption.
 * Resolves true when the flow should carry on (the line finished, or the child tapped to skip it),
 * false when something else took over (another line, a tap on a character, leaving the screen).
 */
export async function narrate(text: string): Promise<boolean> {
  const my = ++seq;
  setCaption(text);
  let finished: boolean;
  if (getSave().voiceMode === 'mute') {
    stopSpeaking();
    const epoch = speechEpoch();
    await new Promise<void>((r) => {
      const t = setTimeout(r, readingMs(text));
      wake = () => {
        clearTimeout(t);
        r();
      };
    });
    finished = my === seq && speechEpoch() === epoch;
  } else {
    finished = await speak(text);
  }
  if (my === seq) setCaption(null);
  return finished || skippedSeq === my;
}

/** Tap-to-skip: cut the current guidance line short and let the flow move on. */
export function skipNarration() {
  skippedSeq = seq;
  stopSpeaking();
  wake?.();
  wake = undefined;
  setCaption(null);
}

export function clearCaption() {
  setCaption(null);
}
