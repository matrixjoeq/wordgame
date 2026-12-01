import { useSyncExternalStore } from 'react';

export type VoiceMode = 'natural' | 'system' | 'mute';

export type WrongEntry = { count: number; lastAt: number; cleared: boolean };

export type SaveData = {
  version: 1;
  completedLevels: number[];
  learnedLevels: number[];
  knownChars: string[];
  wrongChars: Record<string, WrongEntry>;
  ownedCards: Record<string, number>;
  stars: number;
  voiceMode: VoiceMode;
  showHints: boolean;
  unlockAll: boolean;
  totalDraws: number;
};

const KEY = 'dino-literacy-save';

export const DEFAULT_SAVE: SaveData = {
  version: 1,
  completedLevels: [],
  learnedLevels: [],
  knownChars: [],
  wrongChars: {},
  ownedCards: {},
  stars: 0,
  voiceMode: 'natural',
  showHints: false,
  unlockAll: false,
  totalDraws: 0,
};

function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw);
    if (parsed?.version !== 1) return { ...DEFAULT_SAVE };
    return { ...DEFAULT_SAVE, ...parsed };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

let state: SaveData = load();
const listeners = new Set<() => void>();

export function getSave() {
  return state;
}

export function updateSave(fn: (s: SaveData) => SaveData) {
  state = fn(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or disabled: keep in-memory state */
  }
  listeners.forEach((l) => l());
}

export function resetSave() {
  const voiceMode = state.voiceMode;
  updateSave(() => ({ ...DEFAULT_SAVE, voiceMode }));
}

export function useSave() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
}

export function addUnique<T>(arr: T[], ...items: T[]) {
  const set = new Set(arr);
  items.forEach((i) => set.add(i));
  return [...set];
}

export function isLevelUnlocked(s: SaveData, levelId: number) {
  return s.unlockAll || levelId === 1 || s.completedLevels.includes(levelId - 1);
}

export function pendingWrong(s: SaveData) {
  return Object.entries(s.wrongChars)
    .filter(([, e]) => !e.cleared)
    .sort((a, b) => b[1].lastAt - a[1].lastAt)
    .map(([id]) => id);
}
