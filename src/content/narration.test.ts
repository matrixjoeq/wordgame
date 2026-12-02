import { describe, expect, it } from 'vitest';
import { CHARS, LEVELS } from './content';
import { LINES } from './lines';
import { STORIES } from './narration';

const sentences = (t: string) => t.split(/[。！？]/).filter((s) => s.trim()).length;
const len = (t: string) => [...t.replace(/[，。！？、：]/g, '')].length;

describe('level stories', () => {
  it('cover every level, and every character of that level exactly', () => {
    expect(Object.keys(STORIES).map(Number).sort((a, b) => a - b)).toEqual(LEVELS.map((l) => l.id));
    for (const level of LEVELS) expect(Object.keys(STORIES[level.id].chars).sort()).toEqual([...level.charIds].sort());
  });

  it('intros are 2 to 4 short sentences', () => {
    for (const [id, s] of Object.entries(STORIES)) {
      expect(sentences(s.intro), `level ${id}: ${s.intro}`).toBeGreaterThanOrEqual(2);
      expect(sentences(s.intro), `level ${id}: ${s.intro}`).toBeLessThanOrEqual(4);
      expect(len(s.intro), `level ${id}: ${s.intro}`).toBeLessThanOrEqual(45);
    }
  });

  it('each character line says the character itself and stays short', () => {
    for (const s of Object.values(STORIES)) {
      for (const [charId, text] of Object.entries(s.chars)) {
        expect(text, charId).toContain(CHARS[charId].hanzi);
        expect(len(text), text).toBeLessThanOrEqual(16);
      }
    }
  });

  it('every level hands over to 闯一闯 and has a short outro', () => {
    for (const s of Object.values(STORIES)) {
      expect(s.toQuiz).toContain('闯一闯');
      expect(len(s.toQuiz), s.toQuiz).toBeLessThanOrEqual(24);
      expect(len(s.outro), s.outro).toBeLessThanOrEqual(28);
    }
  });

  it('in-quiz cues are short so they do not hold the child up', () => {
    for (const t of [...LINES.quizStart, ...LINES.lastQuestion, ...LINES.reviewCard]) expect(len(t), t).toBeLessThanOrEqual(16);
  });
});
