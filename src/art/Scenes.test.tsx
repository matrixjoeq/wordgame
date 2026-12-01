import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CHARS } from '../content/content';
import { Scene } from './Scenes';

describe('Scene', () => {
  const empty = renderToStaticMarkup(<Scene charId="__none__" />);

  it('draws a picture for every character, with no words or digits in it', () => {
    for (const id of Object.keys(CHARS)) {
      const svg = renderToStaticMarkup(<Scene charId={id} />);
      expect(svg.length, id).toBeGreaterThan(empty.length + 400);
      expect(svg, id).not.toContain('NaN');
      for (const [, text] of svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)) expect(text, id).not.toMatch(/[0-9A-Za-z\u4e00-\u9fff]/);
    }
  });

  it('gives each character a different picture', () => {
    const pics = Object.keys(CHARS).map((id) => renderToStaticMarkup(<Scene charId={id} />).replace(/id="[^"]*"|url\(#[^)]*\)/g, ''));
    expect(new Set(pics).size).toBe(pics.length);
  });
});
