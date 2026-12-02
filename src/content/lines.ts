import { CARDS, type DinoCard } from './cards';
import { CHARS, type Char, type Rarity } from './content';
import { STORIES } from './narration';

/**
 * Every phrase the game says out loud lives here (or comes from CHARS / CARDS / STORIES),
 * so `scripts/gen-audio.py` can pre-record all of it. After editing any text,
 * re-run `npm run gen:audio`; a unit test fails if a line has no recording.
 */
export const LINES = {
  hello: ['你好呀！我们一起来玩吧！'],
  voiceDemo: ['你好呀，我是小恐龙，我们一起来认字吧！'],
  findChar: ['竖起小耳朵，找一找这个字。', '听好啦，是哪个字呢？', '仔细听，帮我找到这个字吧。'],
  findInSentence: ['听听这句话，哪个字藏在里面？', '仔细听哦，这句话里有哪个字呀？', '小耳朵准备好，听完找一找。'],
  seeImage: ['看看这张图，是哪个字呀？', '仔细看看图，它说的是哪个字？', '这张图是哪个字呢？找找看。'],
  // Kept short: the next question waits until praise finishes.
  praise: ['真棒！', '答对啦！', '哇，一下就找到了！', '对啦，就是它！', '好眼力！', '你真厉害！', '没错没错！', '太棒啦！'],
  tryAgain: ['没关系，我们再看一看。', '差一点点哦，一起再认识它一次。', '不要紧，我们来看看正确的字。', '嗯，不是这个哦，我们一起看看。'],
  reviewCard: ['这个字我们以前见过，再来认一认。', '老朋友又来啦，还记得它吗？'],
  quizStart: ['闯一闯开始啦！竖起耳朵，睁大眼睛。', '准备好了吗？我们出发！'],
  lastQuestion: ['最后一题啦，加油！'],
  tapCard: ['快点一下卡片，看看是哪只恐龙？', '点一点卡片，看看谁来啦？', '翻开卡片，看看抽到了谁！'],
  newCard: ['新朋友加入图鉴啦！', '欢迎新朋友，它住进图鉴啦！'],
  duplicateCard: ['这张你已经有啦，送你三颗星星！', '又是它呀！换成三颗星星送给你！'],
  reviewAllDone: ['全都记住啦，你真棒！', '一个都没错，太厉害啦！'],
  reviewSomeLeft: ['复习完啦！还有几个字，我们下次再练练。', '辛苦啦！剩下的字下次再来练一练。'],
} satisfies Record<string, string[]>;

export type LineGroup = keyof typeof LINES;

export const RARITY_LINES: Record<Rarity, string> = {
  common: '抽到啦！',
  rare: '哇，是稀有卡！',
  epic: '哇哦！是史诗卡！',
  legendary: '太厉害了！是传说卡！',
  hidden: '天哪！是神秘的隐藏卡！',
};

const lastPicked: Partial<Record<LineGroup, number>> = {};

/** Random variant of a group, never the same one twice in a row. */
export function line(group: LineGroup, rnd = Math.random): string {
  const options = LINES[group];
  if (options.length === 1) return options[0];
  let i = Math.floor(rnd() * options.length);
  if (i === lastPicked[group]) i = (i + 1) % options.length;
  lastPicked[group] = i;
  return options[i];
}

/** "大恐龙的大" — how a teacher names a character so it can't be misheard. */
export const callout = (c: Char) => `${c.word}的${c.hanzi}`;
export const cardLine = (card: DinoCard) => `${card.name}，${card.trait}！`;

export type LineKind = 'char' | 'word' | 'sentence' | 'hint' | 'callout' | 'card' | 'prompt' | 'story';
export type SpokenLine = { id: string; kind: LineKind; text: string };

export function allSpokenLines(): SpokenLine[] {
  const out: SpokenLine[] = [];
  for (const c of Object.values(CHARS)) {
    out.push(
      { id: `char-${c.id}`, kind: 'char', text: c.hanzi },
      { id: `word-${c.id}`, kind: 'word', text: c.word },
      { id: `callout-${c.id}`, kind: 'callout', text: callout(c) },
      { id: `sentence-${c.id}`, kind: 'sentence', text: c.sentence },
      { id: `hint-${c.id}`, kind: 'hint', text: c.memoryHint },
    );
  }
  for (const [levelId, s] of Object.entries(STORIES)) {
    out.push({ id: `story-${levelId}-intro`, kind: 'story', text: s.intro });
    for (const [charId, text] of Object.entries(s.chars)) out.push({ id: `story-${levelId}-${charId}`, kind: 'story', text });
    out.push(
      { id: `story-${levelId}-to-quiz`, kind: 'story', text: s.toQuiz },
      { id: `story-${levelId}-outro`, kind: 'story', text: s.outro },
    );
  }
  for (const card of CARDS) out.push({ id: `card-${card.id}`, kind: 'card', text: cardLine(card) });
  for (const [r, text] of Object.entries(RARITY_LINES)) out.push({ id: `rarity-${r}`, kind: 'prompt', text });
  for (const [group, texts] of Object.entries(LINES)) {
    const slug = group.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
    texts.forEach((text, i) => out.push({ id: `${slug}-${i + 1}`, kind: 'prompt', text }));
  }
  return out;
}
