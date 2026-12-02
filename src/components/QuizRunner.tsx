import { useCallback, useEffect, useRef, useState } from 'react';
import { DinoG, MASCOT } from '../art/Dino';
import { ListenScene, Scene } from '../art/Scenes';
import { CHARS } from '../content/content';
import { LINES, callout, line } from '../content/lines';
import { preloadSpeech, sfx, speak, stopSpeaking, useSpeaking } from '../lib/audio';
import type { Question } from '../lib/game';
import { narrate } from '../lib/narration';
import { addUnique, updateSave } from '../lib/save';
import { Caption } from './Caption';
import { ArrowLeft, ArrowRight, SpeakerIcon } from './icons';
import { Confetti } from './Confetti';

export type QuizResult = { correct: number; total: number; wrongIds: string[] };
/** Short guidance said before the first and before the last question. */
export type QuizCues = { start?: string; last?: string };

/** The first time a question is asked it gets a friendly lead-in; replays go straight to the point. */
function promptFor(q: Question, intro: boolean) {
  const c = CHARS[q.answer];
  if (q.type === 'listen_char') return [...(intro ? [line('findChar')] : []), c.hanzi, callout(c)];
  if (q.type === 'listen_sentence') return [...(intro ? [line('findInSentence')] : []), c.sentence];
  return [line('seeImage')];
}

export function QuizRunner({
  questions,
  title,
  onExit,
  onDone,
  onFocus,
  onStar,
  cues,
}: {
  questions: Question[];
  title: string;
  onExit: () => void;
  onDone: (r: QuizResult) => void;
  onFocus: (charId: string) => void;
  onStar: () => void;
  cues?: QuizCues;
}) {
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<'answer' | 'correct' | 'relearn'>('answer');
  const [picked, setPicked] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const speaking = useSpeaking();
  const q = questions[idx];
  const ans = CHARS[q.answer];

  useEffect(() => {
    onFocus(q.answer);
    let alive = true;
    const cue = idx === 0 ? cues?.start : idx === questions.length - 1 ? cues?.last : undefined;
    const t = setTimeout(async () => {
      if (cue && !(await narrate(cue))) return;
      if (alive) speak(...promptFor(q, true));
    }, 350);
    const nextQ = questions[idx + 1];
    if (nextQ) preloadSpeech(promptFor(nextQ, false));
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [idx]);

  useEffect(() => {
    preloadSpeech([...(cues?.start ? [cues.start] : []), ...(cues?.last ? [cues.last] : []), ...LINES.praise, ...LINES.tryAgain, ...LINES.findChar, ...LINES.findInSentence, ...LINES.seeImage]);
  }, []);

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stopSpeaking();
    };
  }, []);

  const next = useCallback(
    (c: number, w: string[]) => {
      if (idx + 1 >= questions.length) {
        onDone({ correct: c, total: questions.length, wrongIds: w });
      } else {
        sfx('page');
        setIdx(idx + 1);
        setPhase('answer');
        setPicked(null);
      }
    },
    [idx, questions.length, onDone],
  );

  const choose = (id: string) => {
    if (phase !== 'answer') return;
    setPicked(id);
    if (id === q.answer) {
      const c = correct + 1;
      setCorrect(c);
      setPhase('correct');
      sfx('correct');
      setTimeout(() => sfx('star'), 300);
      onStar();
      const missedThisRun = wrongIds.includes(q.answer);
      updateSave((s) => {
        const wrong = { ...s.wrongChars };
        if (!missedThisRun && wrong[q.answer] && !wrong[q.answer].cleared) wrong[q.answer] = { ...wrong[q.answer], cleared: true };
        return { ...s, stars: s.stars + 1, knownChars: addUnique(s.knownChars, q.answer), wrongChars: wrong };
      });
      const minPause = new Promise((r) => setTimeout(r, 1300));
      Promise.all([speak(line('praise')), minPause]).then(() => {
        if (mounted.current) next(c, wrongIds);
      });
    } else {
      sfx('wrong');
      const w = addUnique(wrongIds, q.answer);
      setWrongIds(w);
      setPhase('relearn');
      updateSave((s) => {
        const prev = s.wrongChars[q.answer];
        return { ...s, wrongChars: { ...s.wrongChars, [q.answer]: { count: (prev?.count ?? 0) + 1, lastAt: Date.now(), cleared: false } } };
      });
      preloadSpeech([ans.hanzi, callout(ans), ans.memoryHint]);
      setTimeout(() => speak(line('tryAgain'), ans.hanzi, callout(ans), ans.memoryHint), 500);
    }
  };

  const replay = () => {
    if (phase === 'relearn') speak(ans.hanzi, callout(ans), ans.memoryHint);
    else speak(...promptFor(q, false));
  };

  return (
    <div className="page quiz-page">
      <div className="page-head">
        <button className="link-btn" onClick={onExit}>
          <ArrowLeft size={18} /> 返回地图
        </button>
        <div className="page-title">{title}</div>
        <div className="page-count">{idx + 1} / {questions.length}</div>
      </div>
      <div className="dots">
        {questions.map((_, i) => (
          <span key={i} className={`dot ${i < idx ? 'done' : ''} ${i === idx ? 'cur' : ''}`} />
        ))}
      </div>

      <div className={`scene-card ${phase === 'relearn' ? 'relearn' : ''}`} key={`${idx}-${phase === 'relearn'}`} data-qtype={q.type}>
        {phase === 'relearn' || q.type === 'see_image' ? <Scene charId={q.answer} /> : <ListenScene sentence={q.type === 'listen_sentence'} />}
        {phase === 'relearn' && (
          <div className="relearn-overlay">
            <svg viewBox="0 0 120 120" className="relearn-dino">
              <DinoG look={MASCOT} x={60} y={62} scale={0.55} />
            </svg>
            <div className="relearn-card pop">
              <div className="relearn-hanzi">{ans.hanzi}</div>
              <div className="relearn-word">{ans.word}</div>
            </div>
          </div>
        )}
        {phase === 'correct' && <Confetti />}
        <Caption />
        <button className={`scene-speaker ${speaking ? 'speaking' : ''}`} onClick={replay} aria-label="再听一次">
          <SpeakerIcon size={30} />
        </button>
      </div>

      <div className="options">
        {q.options.map((id) => {
          const cls =
            phase === 'correct' && id === q.answer
              ? 'right'
              : phase === 'relearn' && id === q.answer
                ? 'reveal'
                : phase === 'relearn' && id === picked
                  ? 'wrong'
                  : phase !== 'answer'
                    ? 'dim'
                    : '';
          return (
            <button key={id} className={`opt ${cls}`} onClick={() => choose(id)} disabled={phase !== 'answer'} data-ok={id === q.answer ? '1' : undefined}>
              {CHARS[id].hanzi}
              {phase === 'correct' && id === q.answer && <span className="fly-star">★</span>}
            </button>
          );
        })}
      </div>

      {phase === 'relearn' && (
        <div className="bottom-bar floating">
          <button className="btn primary big pop" onClick={() => next(correct, wrongIds)} aria-label="下一题">
            <ArrowRight size={32} />
          </button>
        </div>
      )}
    </div>
  );
}
