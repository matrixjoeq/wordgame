import { useCallback, useEffect, useMemo, useState } from 'react';
import { ParentModal, type Focus } from './components/ParentModal';
import { QuizRunner } from './components/QuizRunner';
import { TapToHear } from './components/TapToHear';
import { TopBar } from './components/TopBar';
import { levelById } from './content/content';
import { LINES, line } from './content/lines';
import { storyOf } from './content/narration';
import { buildQuiz } from './lib/game';
import { addUnique, getSave, updateSave } from './lib/save';
import { preloadSpeech, stopSpeaking } from './lib/audio';
import { Codex } from './screens/Codex';
import { Home } from './screens/Home';
import { Learn } from './screens/Learn';
import { Review } from './screens/Review';
import { Reward } from './screens/Reward';

export type Screen =
  | { name: 'home' }
  | { name: 'learn'; levelId: number }
  | { name: 'quiz'; levelId: number }
  | { name: 'reward'; levelId: number; correct: number; total: number; firstClear: boolean }
  | { name: 'codex' }
  | { name: 'review' };

export type Nav = (s: Screen) => void;

function LevelQuiz({ levelId, go, onFocus, onStar }: { levelId: number; go: Nav; onFocus: (id: string) => void; onStar: () => void }) {
  const level = levelById(levelId)!;
  const questions = useMemo(() => buildQuiz(level.charIds), [level]);
  const cues = useMemo(() => ({ start: line('quizStart'), last: line('lastQuestion') }), [level]);
  useEffect(() => preloadSpeech([storyOf(levelId).outro, ...LINES.tapCard]), [levelId]);
  return (
    <QuizRunner
      questions={questions}
      cues={cues}
      title={`第${level.id}关 · ${level.title}`}
      onExit={() => go({ name: 'home' })}
      onFocus={onFocus}
      onStar={onStar}
      onDone={(r) => {
        const firstClear = !getSave().completedLevels.includes(levelId);
        updateSave((s) => ({ ...s, completedLevels: addUnique(s.completedLevels, levelId) }));
        go({ name: 'reward', levelId, correct: r.correct, total: r.total, firstClear });
      }}
    />
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [parentOpen, setParentOpen] = useState(false);
  const [focus, setFocus] = useState<Focus>({});
  const [starPulse, setStarPulse] = useState(0);
  const [visit, setVisit] = useState(0);

  const go: Nav = useCallback((s) => {
    stopSpeaking();
    setScreen(s);
    setVisit((v) => v + 1);
    setFocus('levelId' in s ? { levelId: s.levelId } : {});
    window.scrollTo({ top: 0 });
  }, []);

  const onFocus = useCallback((charId: string) => setFocus((f) => ({ ...f, charId })), []);
  const onStar = useCallback(() => setStarPulse((n) => n + 1), []);

  return (
    <div className="app">
      <TopBar onMap={() => go({ name: 'home' })} onParent={() => setParentOpen(true)} starPulse={starPulse} />
      <main className="main" key={visit}>
        {screen.name === 'home' && <Home go={go} />}
        {screen.name === 'learn' && <Learn levelId={screen.levelId} go={go} onFocus={onFocus} />}
        {screen.name === 'quiz' && <LevelQuiz levelId={screen.levelId} go={go} onFocus={onFocus} onStar={onStar} />}
        {screen.name === 'reward' && <Reward {...screen} go={go} onStar={onStar} />}
        {screen.name === 'codex' && <Codex go={go} />}
        {screen.name === 'review' && <Review go={go} onFocus={onFocus} onStar={onStar} />}
      </main>
      <TapToHear />
      {parentOpen && <ParentModal focus={focus} onClose={() => setParentOpen(false)} />}
    </div>
  );
}
