import { describe, expect, it } from 'vitest';
import { DEFAULT_SAVE, isLevelUnlocked, normalize, resetLevels, type SaveData } from './save';

const played: SaveData = {
  ...DEFAULT_SAVE,
  completedLevels: [1, 2, 3],
  learnedLevels: [1, 2, 3, 4],
  knownChars: ['da', 'xiao'],
  wrongChars: { da: { count: 2, lastAt: 5, cleared: false } },
  ownedCards: { trex: 3, trike: 1 },
  stars: 42,
  voiceMode: 'system',
  showHints: true,
  showCaptions: false,
  unlockAll: true,
  totalDraws: 7,
};

describe('resetLevels', () => {
  it('clears level progress only', () => {
    const s = resetLevels(played);
    expect(s.completedLevels).toEqual([]);
    expect(s.learnedLevels).toEqual([]);
    expect(s).toEqual({ ...played, completedLevels: [], learnedLevels: [] });
  });

  it('locks levels again so the next clear counts as a first clear', () => {
    const s = resetLevels({ ...played, unlockAll: false });
    expect(isLevelUnlocked(s, 1)).toBe(true);
    expect(isLevelUnlocked(s, 2)).toBe(false);
    expect(s.completedLevels.includes(1)).toBe(false);
  });
});

describe('normalize', () => {
  it('keeps valid counts from an old save', () => {
    const old = { ...DEFAULT_SAVE, completedLevels: [1], ownedCards: { trex: 1, stego: 4 } };
    expect(normalize(old)).toEqual(old);
  });

  it('drops broken card counts and floors fractions', () => {
    const bad = { ...DEFAULT_SAVE, ownedCards: { trex: 2.7, a: 0, b: -1, c: 'x', d: null, e: '3' } as unknown as Record<string, number> };
    expect(normalize(bad).ownedCards).toEqual({ trex: 2, e: 3 });
  });

  it('copes with a missing ownedCards field', () => {
    expect(normalize({ ...DEFAULT_SAVE, ownedCards: undefined } as unknown as SaveData).ownedCards).toEqual({});
  });
});
