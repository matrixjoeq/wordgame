import { describe, expect, it } from 'vitest';
import { CARDS } from '../content/cards';
import { CHARS, LEVELS, RARITY_ORDER } from '../content/content';
import { buildQuiz, buildReviewQuiz, drawCard } from './game';

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('buildQuiz', () => {
  it('builds 8 valid questions covering every character and all three types', () => {
    for (const level of LEVELS) {
      for (let n = 0; n < 200; n++) {
        const qs = buildQuiz(level.charIds);
        expect(qs).toHaveLength(8);
        expect(new Set(qs.map((q) => q.answer))).toEqual(new Set(level.charIds));
        for (const t of ['listen_char', 'see_image', 'listen_sentence']) {
          expect(qs.filter((q) => q.type === t).length).toBeGreaterThanOrEqual(2);
        }
        for (const q of qs) {
          expect(q.options).toHaveLength(4);
          expect(new Set(q.options).size).toBe(4);
          expect(q.options).toContain(q.answer);
          q.options.forEach((o) => expect(level.charIds).toContain(o));
        }
      }
    }
  });

  it('never repeats an (answer, type) pair or an option set, and spreads repeats apart (seeded)', () => {
    for (const level of LEVELS) {
      for (let seed = 1; seed <= 2000; seed++) {
        const qs = buildQuiz(level.charIds, 8, mulberry32(seed * 7919 + level.id));
        expect(qs).toHaveLength(8);
        expect(new Set(qs.map((q) => q.answer))).toEqual(new Set(level.charIds));
        for (const t of ['listen_char', 'see_image', 'listen_sentence']) {
          expect(qs.filter((q) => q.type === t).length).toBeGreaterThanOrEqual(2);
        }
        expect(new Set(qs.map((q) => `${q.answer}|${q.type}`)).size).toBe(qs.length);
        qs.forEach((q, i) => i > 0 && expect(q.answer).not.toBe(qs[i - 1].answer));

        const seen = new Map<string, { index: number; set: string }>();
        qs.forEach((q, i) => {
          const set = [...q.options].sort().join();
          const prev = seen.get(q.answer);
          if (prev) {
            expect(set).not.toBe(prev.set);
            expect(i - prev.index).toBeGreaterThanOrEqual(3);
            expect(i).toBeGreaterThanOrEqual(qs.length / 2);
          }
          seen.set(q.answer, { index: i, set });
        });
      }
    }
  });

  it('builds review quizzes with each pending character once (seeded)', () => {
    const pending = [...LEVELS[0].charIds.slice(0, 3), ...LEVELS[1].charIds.slice(0, 2), LEVELS[0].charIds[0]];
    for (let seed = 1; seed <= 500; seed++) {
      const qs = buildReviewQuiz(pending, mulberry32(seed));
      expect(qs).toHaveLength(5);
      expect(new Set(qs.map((q) => `${q.answer}|${q.type}`)).size).toBe(qs.length);
      expect(new Set(qs.map((q) => q.answer)).size).toBe(qs.length);
      for (const q of qs) {
        expect(new Set(q.options).size).toBe(4);
        expect(q.options).toContain(q.answer);
      }
    }
  });

  it('keeps sentences and words unambiguous within a level', () => {
    for (const level of LEVELS) {
      for (const id of level.charIds) {
        const others = level.charIds.filter((c) => c !== id).map((c) => CHARS[c].hanzi);
        for (const h of others) {
          expect(CHARS[id].sentence).not.toContain(h);
          expect(CHARS[id].word).not.toContain(h);
        }
        expect(CHARS[id].sentence).toContain(CHARS[id].hanzi);
      }
    }
  });
});

describe('drawCard', () => {
  it('has 24 cards across all five rarities', () => {
    expect(CARDS).toHaveLength(24);
    RARITY_ORDER.forEach((r) => expect(CARDS.some((c) => c.rarity === r)).toBe(true));
  });

  it('never repeats while guaranteeNew is set, until the set is complete', () => {
    const owned: Record<string, number> = {};
    for (let i = 0; i < CARDS.length; i++) {
      const r = drawCard(owned, true);
      expect(r.duplicate).toBe(false);
      owned[r.card.id] = 1;
    }
    expect(Object.keys(owned)).toHaveLength(24);
    expect(drawCard(owned, true).duplicate).toBe(true);
  });

  it('follows the rarity weights over 500 draws', () => {
    const counts: Record<string, number> = {};
    for (let i = 0; i < 500; i++) {
      const r = drawCard({}, false);
      counts[r.card.rarity] = (counts[r.card.rarity] ?? 0) + 1;
    }
    expect(counts.common).toBeGreaterThan(counts.rare);
    expect(counts.rare).toBeGreaterThan(counts.legendary ?? 0);
    expect(counts.common / 500).toBeGreaterThan(0.4);
  });
});
