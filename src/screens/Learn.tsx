import { useEffect, useMemo, useState } from 'react';
import { Scene } from '../art/Scenes';
import { ArrowLeft, ArrowRight, BulbIcon, EyeIcon, EyeOffIcon, RepeatIcon, SpeakerIcon } from '../components/icons';
import { CHARS, levelById } from '../content/content';
import { preloadSpeech, sfx, speak, stopSpeaking, useSpeaking } from '../lib/audio';
import { addUnique, getSave, pendingWrong, updateSave, useSave } from '../lib/save';
import type { Nav } from '../App';

const MAX_REVIEW_CARDS = 2;

export function Learn({ levelId, go, onFocus }: { levelId: number; go: Nav; onFocus: (charId: string) => void }) {
  const level = levelById(levelId)!;
  const save = useSave();
  const speaking = useSpeaking();

  // Resurface previously-missed characters the child has already been taught (computed once per visit).
  const cards = useMemo(() => {
    const s = getSave();
    const review = pendingWrong(s)
      .filter((id) => !level.charIds.includes(id))
      .slice(0, MAX_REVIEW_CARDS)
      .map((id) => ({ id, review: true }));
    return [...review, ...level.charIds.map((id) => ({ id, review: false }))];
  }, [level]);

  const [idx, setIdx] = useState(0);
  const [hidden, setHidden] = useState(false);
  const card = cards[idx];
  const c = CHARS[card.id];
  const last = idx === cards.length - 1;

  useEffect(() => {
    onFocus(card.id);
    setHidden(false);
    const t = setTimeout(() => speak(c.hanzi, c.word), 400);
    preloadSpeech([c.hanzi, c.word, c.sentence, c.memoryHint]);
    const nextCard = cards[idx + 1];
    if (nextCard) preloadSpeech([CHARS[nextCard.id].hanzi, CHARS[nextCard.id].word]);
    return () => clearTimeout(t);
  }, [idx]);

  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    if (last) updateSave((s) => ({ ...s, learnedLevels: addUnique(s.learnedLevels, levelId) }));
  }, [last, levelId]);

  const move = (d: number) => {
    sfx('page');
    setIdx((i) => Math.min(cards.length - 1, Math.max(0, i + d)));
  };

  return (
    <div className="page learn-page">
      <div className="page-head">
        <button className="link-btn" onClick={() => go({ name: 'home' })}>
          <ArrowLeft size={18} /> 返回地图
        </button>
        <div className="page-title">第{level.id}关 · {level.title}</div>
        <div className="page-count">{idx + 1} / {cards.length}</div>
      </div>
      <div className="eggs">
        {cards.map((cd, i) => (
          <button
            key={i}
            className={`egg ${i < idx ? 'done' : ''} ${i === idx ? 'cur' : ''} ${cd.review ? 'review' : ''}`}
            onClick={() => { sfx('tap'); setIdx(i); }}
            aria-label={`第${i + 1}张`}
          />
        ))}
      </div>

      <div className="scene-card" key={idx}>
        <Scene charId={card.id} />
        {card.review && (
          <span className="review-badge" title="复习">
            <RepeatIcon size={18} />
          </span>
        )}
        <button className={`scene-eye ${hidden ? 'on' : ''}`} onClick={() => { sfx('tap'); setHidden((h) => !h); if (hidden) speak(c.hanzi); }} aria-label="遮住大字，看图猜一猜">
          {hidden ? <EyeOffIcon size={22} /> : <EyeIcon size={22} />}
        </button>
        <button className={`scene-speaker ${speaking ? 'speaking' : ''}`} onClick={() => speak(c.sentence)} aria-label="听短句">
          <SpeakerIcon size={30} />
        </button>
      </div>

      <div className="char-block">
        <button className={`big-hanzi ${hidden ? 'hidden' : 'pop'}`} key={`${idx}-${hidden}`} onClick={() => speak(c.hanzi)} aria-label="听单字">
          {hidden ? '?' : c.hanzi}
        </button>
        <div className="word-row">
          <span className="word">{hidden ? '' : c.word}</span>
          <button className="mini-speaker" onClick={() => speak(c.word)} aria-label="听词语">
            <SpeakerIcon size={20} />
          </button>
          <button className="mini-speaker bulb" onClick={() => speak(c.memoryHint)} aria-label="记一记">
            <BulbIcon size={20} />
          </button>
        </div>
        {save.showHints && <div className="hint-bubble">{c.memoryHint}</div>}
      </div>

      <div className="bottom-bar">
        <button className="btn ghost big" onClick={() => move(-1)} disabled={idx === 0} aria-label="上一张">
          <ArrowLeft size={30} />
        </button>
        {last ? (
          <button className="btn primary big go-quiz pop" onClick={() => { sfx('unlock'); go({ name: 'quiz', levelId }); }}>
            闯一闯 <ArrowRight size={28} />
          </button>
        ) : (
          <button className="btn primary big" onClick={() => move(1)} aria-label="下一张">
            <ArrowRight size={30} />
          </button>
        )}
      </div>
    </div>
  );
}
