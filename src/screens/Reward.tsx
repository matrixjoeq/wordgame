import { useEffect, useState } from 'react';
import { CardBack, DinoCardView } from '../components/DinoCardView';
import { Confetti } from '../components/Confetti';
import { CARDS } from '../content/cards';
import { LEVELS, RARITY_INFO, levelById } from '../content/content';
import { Caption } from '../components/Caption';
import { LINES, RARITY_LINES, cardLine, line } from '../content/lines';
import { storyOf } from '../content/narration';
import { preloadSpeech, sfx, speak, stopSpeaking } from '../lib/audio';
import { narrate } from '../lib/narration';
import { DUPLICATE_STARS, EXTRA_DRAW_COST, FINALE_MIN_RARITY, drawCard, type DrawResult } from '../lib/game';
import { getSave, updateSave, useSave } from '../lib/save';
import type { Nav } from '../App';

export function Reward({ levelId, correct, total, firstClear, go, onStar }: { levelId: number; correct: number; total: number; firstClear: boolean; go: Nav; onStar: () => void }) {
  const save = useSave();
  const [result, setResult] = useState<DrawResult | null>(null);
  const [flipping, setFlipping] = useState(false);
  const [guaranteeNew, setGuaranteeNew] = useState(firstClear);
  const [drawNo, setDrawNo] = useState(0);
  const nextLevel = levelById(levelId + 1);
  const isFinale = levelId === LEVELS[LEVELS.length - 1].id;
  const owned = Object.keys(save.ownedCards).length;

  useEffect(() => {
    sfx('reveal');
    let alive = true;
    const t = setTimeout(async () => {
      if ((await narrate(storyOf(levelId).outro)) && alive) speak(line('tapCard'));
    }, 600);
    preloadSpeech([...Object.values(RARITY_LINES), ...LINES.newCard, ...LINES.duplicateCard]);
    return () => {
      alive = false;
      clearTimeout(t);
      stopSpeaking();
    };
  }, []);

  const flip = () => {
    if (result || flipping) return;
    setFlipping(true);
    sfx('flip');
    const r = drawCard(getSave().ownedCards, guaranteeNew, Math.random, guaranteeNew && isFinale ? FINALE_MIN_RARITY : 'common');
    setTimeout(() => {
      updateSave((s) => ({
        ...s,
        ownedCards: { ...s.ownedCards, [r.card.id]: (s.ownedCards[r.card.id] ?? 0) + 1 },
        stars: s.stars + (r.duplicate ? DUPLICATE_STARS : 0),
        totalDraws: s.totalDraws + 1,
      }));
      setResult(r);
      setFlipping(false);
      sfx('reveal');
      if (r.duplicate) {
        onStar();
        setTimeout(() => sfx('star'), 500);
      }
      speak(RARITY_LINES[r.card.rarity], cardLine(r.card), line(r.duplicate ? 'duplicateCard' : 'newCard'));
    }, 650);
  };

  const drawAgain = () => {
    if (save.stars < EXTRA_DRAW_COST) return;
    sfx('tap');
    updateSave((s) => ({ ...s, stars: s.stars - EXTRA_DRAW_COST }));
    setGuaranteeNew(false);
    setResult(null);
    setDrawNo((n) => n + 1);
  };

  return (
    <div className="page reward-page">
      {result && <Confetti count={40} key={drawNo} />}
      <h1 className="reward-title pop">{isFinale ? '五座岛全部通关啦！' : '通关啦！'}</h1>
      <p className="reward-sub">
        {result ? `答对 ${correct}/${total} 题` : '点一下，翻开看看抽到了谁'}
      </p>
      {!result && (
        <div className="reward-caption">
          <Caption inline />
        </div>
      )}

      <div className="flip-wrap" key={drawNo} onClick={flip}>
        <div className={`flip-card ${result ? 'flipped' : ''} ${flipping ? 'shaking' : ''}`}>
          <div className="flip-face front">
            <CardBack big />
          </div>
          <div className="flip-face back">{result && <DinoCardView card={result.card} big />}</div>
        </div>
      </div>
      {!result && <p className="tap-hint bounce">👆 点卡片翻开</p>}

      {result && (
        <div className="reveal-info">
          <span className="rarity-pill" style={{ background: RARITY_INFO[result.card.rarity].color }}>
            {RARITY_INFO[result.card.rarity].label} {'★'.repeat(RARITY_INFO[result.card.rarity].stars)}
          </span>
          <h2>{result.card.name}</h2>
          <p className="trait">{result.card.trait}</p>
          {result.duplicate ? (
            <div className="dup-note pop">这张已经有了（现在有 {save.ownedCards[result.card.id]} 张），换成 {DUPLICATE_STARS} 颗星星 {'★'.repeat(DUPLICATE_STARS)}</div>
          ) : (
            <div className="new-note pop">新朋友加入图鉴！</div>
          )}
          <p className="muted">已收集 {owned} / {CARDS.length} 张 · 累计 {save.stars} 颗星星</p>
        </div>
      )}

      {result && (
        <div className="reward-actions">
          <button className="btn yellow" onClick={drawAgain} disabled={save.stars < EXTRA_DRAW_COST}>
            再抽一张 <small>★{EXTRA_DRAW_COST}</small>
          </button>
          <button className="btn ghost" onClick={() => go({ name: 'codex' })}>去看图鉴</button>
          {nextLevel ? (
            <button className="btn primary" onClick={() => go({ name: 'learn', levelId: nextLevel.id })}>下一关</button>
          ) : (
            <button className="btn primary" onClick={() => go({ name: 'home' })}>全部通关啦 🎉</button>
          )}
          <button className="btn ghost" onClick={() => go({ name: 'home' })}>返回地图</button>
        </div>
      )}
    </div>
  );
}
