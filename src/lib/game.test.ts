import { describe, expect, it } from 'vitest';
import { CARDS } from '../content/cards';
import { CHARS, ISLANDS, LEVELS, RARITY_ORDER } from '../content/content';
import { callout } from '../content/lines';
import { FINALE_MIN_RARITY, buildQuiz, buildReviewQuiz, drawCard, type Question } from './game';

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

/** What the child actually hears or sees for a question; two questions with the same prompt are effectively identical. */
const promptOf = (q: Question) =>
  q.type === 'listen_char' ? callout(CHARS[q.answer]) : q.type === 'listen_sentence' ? CHARS[q.answer].sentence : `picture:${q.answer}`;

describe('content', () => {
  it('has 10 levels of 5 characters over 5 open islands, each of the 50 characters used once', () => {
    expect(LEVELS.map((l) => l.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const used = LEVELS.flatMap((l) => l.charIds);
    expect(used).toHaveLength(50);
    expect(new Set(used).size).toBe(50);
    expect(new Set(used)).toEqual(new Set(Object.keys(CHARS)));
    Object.entries(CHARS).forEach(([id, c]) => expect(c.id).toBe(id));
    expect(new Set(Object.values(CHARS).map((c) => c.hanzi)).size).toBe(50);
    for (const isl of ISLANDS) {
      expect(isl.open).toBe(true);
      for (const lid of isl.levelIds) expect(LEVELS.find((l) => l.id === lid)?.islandId).toBe(isl.id);
    }
    expect(ISLANDS.flatMap((i) => i.levelIds).sort((a, b) => a - b)).toEqual(LEVELS.map((l) => l.id));
  });

  it('gives every character its own word, callout and sentence', () => {
    const all = Object.values(CHARS);
    for (const key of ['word', 'sentence'] as const) expect(new Set(all.map((c) => c[key])).size).toBe(all.length);
    expect(new Set(all.map(callout)).size).toBe(all.length);
  });
});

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
        expect(new Set(qs.map(promptOf)).size).toBe(qs.length);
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

  it('builds review quizzes with each pending character once, options from its own level (seeded)', () => {
    const pending = [...LEVELS.flatMap((l) => l.charIds.slice(0, 1 + (l.id % 2))), LEVELS[0].charIds[0], LEVELS[9].charIds[0]];
    const unique = new Set(pending).size;
    for (let seed = 1; seed <= 500; seed++) {
      const qs = buildReviewQuiz(pending, mulberry32(seed));
      expect(qs).toHaveLength(unique);
      expect(new Set(qs.map(promptOf)).size).toBe(qs.length);
      for (const q of qs) {
        const level = LEVELS.find((l) => l.charIds.includes(q.answer))!;
        q.options.forEach((o) => expect(level.charIds).toContain(o));
      }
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

  it('gives the finale an epic-or-better new card while one is left, then falls back (seeded)', () => {
    const floor = RARITY_ORDER.indexOf(FINALE_MIN_RARITY);
    const premium = CARDS.filter((c) => RARITY_ORDER.indexOf(c.rarity) >= floor);
    for (let seed = 1; seed <= 300; seed++) {
      const owned: Record<string, number> = Object.fromEntries(CARDS.filter((c) => c.rarity === 'common').map((c) => [c.id, 1]));
      const r = drawCard(owned, true, mulberry32(seed), FINALE_MIN_RARITY);
      expect(r.duplicate).toBe(false);
      expect(RARITY_ORDER.indexOf(r.card.rarity)).toBeGreaterThanOrEqual(floor);
    }
    const allPremium = Object.fromEntries(premium.map((c) => [c.id, 1]));
    const r = drawCard(allPremium, true, mulberry32(1), FINALE_MIN_RARITY);
    expect(r.duplicate).toBe(false);
    expect(RARITY_ORDER.indexOf(r.card.rarity)).toBeLessThan(floor);
  });

  it('draws normally on a first clear once every card is owned, finale included', () => {
    const all = Object.fromEntries(CARDS.map((c) => [c.id, 2]));
    const seen = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const r = drawCard(all, true, mulberry32(seed), FINALE_MIN_RARITY);
      expect(r.duplicate).toBe(true);
      seen.add(r.card.rarity);
    }
    expect(seen.has('common')).toBe(true);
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
