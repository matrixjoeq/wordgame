import { CARDS, type DinoCard } from '../content/cards';
import { RARITY_INFO, RARITY_ORDER, levelOfChar, type Rarity } from '../content/content';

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

const QTYPES: QType[] = ['listen_char', 'see_image', 'listen_sentence'];

/** Lower is better: back-to-back repeats, then repeats closer than 3 apart, then second occurrences in the first half. */
function orderPenalty(answers: string[]): number {
  let adjacent = 0;
  let close = 0;
  let early = 0;
  const last = new Map<string, number>();
  answers.forEach((a, i) => {
    const prev = last.get(a);
    if (prev !== undefined) {
      if (i - prev === 1) adjacent++;
      if (i - prev < 3) close++;
      if (i < answers.length / 2) early++;
    }
    last.set(a, i);
  });
  return adjacent * 100 + close * 10 + early;
}

function orderAnswers(pool: string[], rnd: () => number): string[] {
  let best = shuffle(pool, rnd);
  let bestPenalty = orderPenalty(best);
  for (let tries = 0; tries < 300 && bestPenalty > 0; tries++) {
    const cand = shuffle(pool, rnd);
    const p = orderPenalty(cand);
    if (p < bestPenalty) [best, bestPenalty] = [cand, p];
  }
  return best;
}

/** Types per position: quotas as even as possible, and each answer's occurrences get distinct types. */
function assignTypes(answers: string[], rnd: () => number): QType[] {
  const quota = new Map<QType, number>(QTYPES.map((t) => [t, Math.floor(answers.length / QTYPES.length)]));
  shuffle(QTYPES, rnd)
    .slice(0, answers.length % QTYPES.length)
    .forEach((t) => quota.set(t, quota.get(t)! + 1));
  const types: QType[] = [];
  const place = (i: number): boolean => {
    if (i === answers.length) return true;
    for (const t of shuffle(QTYPES, rnd)) {
      if (quota.get(t) === 0) continue;
      if (answers.some((a, j) => j < i && a === answers[i] && types[j] === t)) continue;
      types[i] = t;
      quota.set(t, quota.get(t)! - 1);
      if (place(i + 1)) return true;
      quota.set(t, quota.get(t)! + 1);
    }
    return false;
  };
  if (!place(0)) throw new Error('buildQuiz: cannot give repeated answers distinct question types');
  return types;
}

/**
 * 8 questions: every character is the answer at least once, plus 3 extras; each type appears at least twice.
 * A repeated character never comes back with the same question type or the same option set, never back to back,
 * and its second appearance is pushed toward the latter half.
 */
export function buildQuiz(charIds: string[], count = 8, rnd = Math.random): Question[] {
  const extras = shuffle(charIds, rnd).slice(0, count - charIds.length);
  const answers = orderAnswers([...charIds, ...extras], rnd);
  const types = assignTypes(answers, rnd);
  const usedSets = new Map<string, Set<string>>();
  return answers.map((answer, i) => {
    const others = charIds.filter((c) => c !== answer);
    const used = usedSets.get(answer) ?? new Set<string>();
    let distractors = shuffle(others, rnd).slice(0, 3);
    for (let tries = 0; tries < 20 && used.has([...distractors].sort().join()); tries++) {
      distractors = shuffle(others, rnd).slice(0, 3);
    }
    used.add([...distractors].sort().join());
    usedSets.set(answer, used);
    return { type: types[i], answer, options: shuffle([answer, ...distractors], rnd) };
  });
}

/** One question per pending wrong character, distractors drawn from that character's level. */
export function buildReviewQuiz(pending: string[], rnd = Math.random): Question[] {
  return shuffle([...new Set(pending)], rnd).map((id): Question => {
    const pool = levelOfChar(id)!.charIds.filter((c) => c !== id);
    return { type: rnd() < 0.5 ? 'listen_char' : 'see_image', answer: id, options: shuffle([id, ...shuffle(pool, rnd).slice(0, 3)], rnd) };
  });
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
 * minRarity: skip lower tiers while any eligible card at or above it is left (the finale's prize).
 * Once every card is owned, both are ignored and it is a normal draw.
 * Otherwise any card can come up; duplicates add to the card's count and convert to stars.
 */
export function drawCard(owned: Record<string, number>, guaranteeNew: boolean, rnd = Math.random, minRarity: Rarity = 'common'): DrawResult {
  const fresh = CARDS.filter((c) => !owned[c.id]);
  const special = guaranteeNew && fresh.length > 0;
  const usable = special ? fresh : CARDS;
  const floor = special ? RARITY_ORDER.indexOf(minRarity) : 0;
  const premium = usable.filter((c) => RARITY_ORDER.indexOf(c.rarity) >= floor);
  const candidates = premium.length ? premium : usable;
  const tiers = RARITY_ORDER.filter((r) => candidates.some((c) => c.rarity === r));
  const tier = rollRarity(tiers, rnd);
  const inTier = candidates.filter((c) => c.rarity === tier);
  const card = inTier[Math.floor(rnd() * inTier.length)];
  return { card, duplicate: !!owned[card.id] };
}

/** First clear of the last level always gives an epic-or-better new card. */
export const FINALE_MIN_RARITY: Rarity = 'epic';
export const DUPLICATE_STARS = 3;
export const EXTRA_DRAW_COST = 10;
