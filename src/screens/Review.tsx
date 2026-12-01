import { useMemo, useState } from 'react';
import { Scene } from '../art/Scenes';
import { ArrowLeft, SpeakerIcon } from '../components/icons';
import { QuizRunner, type QuizResult } from '../components/QuizRunner';
import { CHARS, levelOfChar } from '../content/content';
import { line } from '../content/lines';
import { sfx, speak } from '../lib/audio';
import { shuffle, type Question } from '../lib/game';
import { pendingWrong, useSave } from '../lib/save';
import type { Nav } from '../App';

export function Review({ go, onFocus, onStar }: { go: Nav; onFocus: (charId: string) => void; onStar: () => void }) {
  const save = useSave();
  const pending = pendingWrong(save);
  const [quiz, setQuiz] = useState<Question[] | null>(null);
  const [done, setDone] = useState<QuizResult | null>(null);

  const build = () =>
    shuffle(pending).map((id): Question => {
      const pool = levelOfChar(id)!.charIds.filter((c) => c !== id);
      return { type: Math.random() < 0.5 ? 'listen_char' : 'see_image', answer: id, options: shuffle([id, ...shuffle(pool).slice(0, 3)]) };
    });

  const cleared = useMemo(() => Object.values(save.wrongChars).filter((e) => e.cleared).length, [save.wrongChars]);

  if (quiz) {
    return (
      <QuizRunner
        questions={quiz}
        title="错字复习站"
        onExit={() => setQuiz(null)}
        onFocus={onFocus}
        onStar={onStar}
        onDone={(r) => {
          setQuiz(null);
          setDone(r);
          sfx('reveal');
          speak(line(r.wrongIds.length ? 'reviewSomeLeft' : 'reviewAllDone'));
        }}
      />
    );
  }

  return (
    <div className="page review-page">
      <div className="page-head">
        <button className="link-btn" onClick={() => go({ name: 'home' })}>
          <ArrowLeft size={18} /> 返回地图
        </button>
        <div className="page-title">错字复习站</div>
        <div />
      </div>
      {done && (
        <div className="review-done pop">
          复习了 {done.total} 个字，答对 {done.correct} 个{done.correct ? `，获得 ${done.correct} 颗星星 ★` : ''}
        </div>
      )}
      {pending.length === 0 ? (
        <div className="empty-state">
          <div className="empty-emoji">🦖✨</div>
          <p>没有要复习的字，太棒了！</p>
          {cleared > 0 && <p className="muted">已经攻克了 {cleared} 个错字</p>}
          <button className="btn primary" onClick={() => go({ name: 'home' })}>回去闯关</button>
        </div>
      ) : (
        <>
          <p className="muted center">点一点，听一听；准备好了就来练一练！</p>
          <div className="review-grid">
            {pending.map((id) => {
              const c = CHARS[id];
              return (
                <button key={id} className="review-cell" onClick={() => { onFocus(id); speak(c.hanzi, c.word, c.sentence); }}>
                  <div className="review-thumb"><Scene charId={id} /></div>
                  <div className="review-hanzi">{c.hanzi}</div>
                  <div className="review-word">{c.word} <SpeakerIcon size={16} /></div>
                  <div className="review-count">错 {save.wrongChars[id].count} 次</div>
                </button>
              );
            })}
          </div>
          <div className="bottom-bar">
            <button className="btn primary big" onClick={() => { sfx('unlock'); setDone(null); setQuiz(build()); }}>
              练一练 ▶
            </button>
          </div>
        </>
      )}
    </div>
  );
}
