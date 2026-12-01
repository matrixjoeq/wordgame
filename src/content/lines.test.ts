/// <reference types="node" />
import { existsSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import manifest from './audio-manifest.json';
import { LINES, allSpokenLines, line } from './lines';

const AUDIO_DIR = new URL('../../public/audio/', import.meta.url);
const recordings = manifest.lines as Record<string, { file: string; ms: number }>;

describe('bundled voice recordings', () => {
  it('has a non-empty recording for every spoken line (run `npm run gen:audio` after editing text)', () => {
    const missing = allSpokenLines().filter(({ text }) => {
      const rec = recordings[text];
      return !rec || !existsSync(new URL(rec.file, AUDIO_DIR)) || statSync(new URL(rec.file, AUDIO_DIR)).size < 1000;
    });
    expect(missing.map((l) => `${l.id}: ${l.text}`)).toEqual([]);
  });

  it('ships no stale recordings', () => {
    const used = new Set([manifest.silence, ...Object.values(recordings).map((r) => r.file)]);
    const files = readdirSync(AUDIO_DIR).filter((f) => f.endsWith('.mp3'));
    expect(files.filter((f) => !used.has(f))).toEqual([]);
  });
});

describe('line()', () => {
  it('never repeats the same variant twice in a row', () => {
    let prev = '';
    for (let i = 0; i < 300; i++) {
      const cur = line('praise');
      expect(LINES.praise).toContain(cur);
      expect(cur).not.toBe(prev);
      prev = cur;
    }
  });
});
