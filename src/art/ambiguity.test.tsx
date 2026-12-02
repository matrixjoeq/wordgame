import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CHARS, LEVELS } from '../content/content';
import check from './ambiguity-check.json';
import { Scene } from './Scenes';

type Verdict = 'no' | 'plausible' | 'likely';
type Judged = { picture: string; picked: string; others: { [hanzi: string]: Verdict } };
const records = check.pictures as { [charId: string]: Judged };

// Changing a picture invalidates its blind-test verdict: re-judge it and record the new fingerprint.
const fingerprint = (charId: string) => {
  const svg = renderToStaticMarkup(<Scene charId={charId} />).replace(/id="[^"]*"|url\(#[^)]*\)/g, '');
  let h = 0x811c9dc5;
  for (let i = 0; i < svg.length; i++) h = Math.imul(h ^ svg.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16).padStart(8, '0');
};

describe('看图选字 ambiguity check', () => {
  it('has a blind-test verdict for every picture, against every other character in its level', () => {
    for (const level of LEVELS) {
      const hanzi = level.charIds.map((id) => CHARS[id].hanzi);
      for (const id of level.charIds) {
        const rec = records[id];
        expect(rec, id).toBeDefined();
        expect(Object.keys(rec.others).sort(), id).toEqual(hanzi.filter((h) => h !== CHARS[id].hanzi).sort());
      }
    }
    expect(Object.keys(records).sort()).toEqual(Object.keys(CHARS).sort());
  });

  it('maps every picture to exactly one character in its level', () => {
    for (const [id, rec] of Object.entries(records)) {
      expect(rec.picked, id).toBe(CHARS[id].hanzi);
      for (const [other, verdict] of Object.entries(rec.others)) expect(verdict, `${CHARS[id].hanzi} → ${other}`).toBe('no');
    }
  });

  it('was judged on the pictures as they are now', () => {
    for (const id of Object.keys(CHARS)) expect(fingerprint(id), `${id}: picture changed since its blind test`).toBe(records[id]?.picture);
  });
});
