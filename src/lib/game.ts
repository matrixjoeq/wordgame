import { CARDS, type DinoCard } from '../content/cards';
import { RARITY_INFO, RARITY_ORDER, type Rarity } from '../content/content';

export type QType = 'listen_char' | 'see_image' | 'listen_sentence';
export type Question = { type: QType; answer: string; options: string[] };

export function shuffle<T>(arr: T[], rnd = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 8 questions: every character is the answer at least once, plus 3 extras; each type appears at least twice. */
export function buildQuiz(charIds: string[], count = 8, rnd = Math.random): Question[] {
  const extras = shuffle(charIds, rnd).slice(0, count - charIds.length);
  let answers = shuffle([...charIds, ...extras], rnd);
  for (let tries = 0; tries < 50 && answers.some((a, i) => i > 0 && a === answers[i - 1]); tries++) {
    answers = shuffle(answers, rnd);
  }
  const base: QType[] = ['listen_char', 'see_image', 'listen_sentence', 'listen_char', 'see_image', 'listen_sentence'];
  const types = shuffle([...base, ...shuffle<QType>(['listen_char', 'see_image', 'listen_sentence'], rnd).slice(0, count - base.length)], rnd);
  return answers.map((answer, i) => ({
    type: types[i],
    answer,
    options: shuffle([answer, ...shuffle(charIds.filter((c) => c !== answer), rnd).slice(0, 3)], rnd),
  }));
}

export type DrawResult = { card: DinoCard; duplicate: boolean };

export function rollRarity(allowed: Rarity[], rnd = Math.random): Rarity {
  const total = allowed.reduce((s, r) => s + RARITY_INFO[r].weight, 0);
  let x = rnd() * total;
  for (const r of allowed) {
    x -= RARITY_INFO[r].weight;
    if (x < 0) return r;
  }
  return allowed[allowed.length - 1];
}

/**
 * guaranteeNew: draw only among cards not yet owned (used for a level's first clear).
 * Otherwise any card can come up; duplicates convert to stars.
 */
export function drawCard(owned: Record<string, number>, guaranteeNew: boolean, rnd = Math.random): DrawResult {
  const pool = guaranteeNew ? CARDS.filter((c) => !owned[c.id]) : CARDS;
  const usable = pool.length ? pool : CARDS;
  const tiers = RARITY_ORDER.filter((r) => usable.some((c) => c.rarity === r));
  const tier = rollRarity(tiers, rnd);
  const inTier = usable.filter((c) => c.rarity === tier);
  const card = inTier[Math.floor(rnd() * inTier.length)];
  return { card, duplicate: !!owned[card.id] };
}

export const DUPLICATE_STARS = 3;
export const EXTRA_DRAW_COST = 10;
