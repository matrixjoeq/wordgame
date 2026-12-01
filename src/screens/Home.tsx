import { useRef } from 'react';
import { HeroScene } from '../art/Scenes';
import { BookIcon, LockIcon, RepeatIcon } from '../components/icons';
import { CARDS } from '../content/cards';
import { CHARS, ISLANDS, LEVELS, levelById } from '../content/content';
import { sfx } from '../lib/audio';
import { isLevelUnlocked, pendingWrong, useSave } from '../lib/save';
import type { Nav } from '../App';

export function Home({ go }: { go: Nav }) {
  const save = useSave();
  const groupRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const nextLevel = LEVELS.find((l) => !save.completedLevels.includes(l.id) && isLevelUnlocked(save, l.id));
  const allDone = LEVELS.every((l) => save.completedLevels.includes(l.id));
  const currentIsland = (nextLevel ?? LEVELS[LEVELS.length - 1]).islandId;
  const wrongCount = pendingWrong(save).length;
  const owned = Object.keys(save.ownedCards).length;

  const startLevel = (id: number) => {
    sfx('tap');
    go({ name: 'learn', levelId: id });
  };

  return (
    <div className="page home">
      <section className="hero">
        <div className="hero-art"><HeroScene /></div>
        <div className="hero-text">
          <h1>和恐龙朋友<br />一起认字</h1>
          <p>先开放 2 座岛 · 4 关 · 20 个字。先看图听一听，再帮小恐龙闯关，通关还能抽一张恐龙卡。</p>
          <button className="btn primary" onClick={() => (allDone ? go({ name: 'codex' }) : startLevel(nextLevel!.id))}>
            {allDone ? '去看恐龙图鉴' : save.completedLevels.length ? '继续冒险' : '开始冒险'}
          </button>
        </div>
      </section>

      <section className="stats">
        <div><b>{save.stars}</b><span>星星</span></div>
        <div><b>{save.completedLevels.length}/{LEVELS.length}</b><span>已完成</span></div>
        <div><b>{save.knownChars.length}</b><span>认识的字</span></div>
        <div><b>{owned}/{CARDS.length}</b><span>恐龙卡</span></div>
      </section>

      <div className="quick-row">
        <button className="chip-btn" onClick={() => { sfx('tap'); go({ name: 'codex' }); }}>
          <BookIcon size={20} /> 恐龙图鉴
        </button>
        <button className="chip-btn" onClick={() => { sfx('tap'); go({ name: 'review' }); }}>
          <RepeatIcon size={20} /> 错字复习站
          {wrongCount > 0 && <span className="badge">{wrongCount}</span>}
        </button>
      </div>

      <section className="island-map" aria-label="恐龙岛地图">
        <svg className="map-path" viewBox="0 0 500 100" preserveAspectRatio="none" aria-hidden>
          <path d="M40 60 C100 10 140 90 200 50 S300 10 350 55 S440 90 470 45" stroke="#c9b48a" strokeWidth="4" strokeDasharray="8 10" fill="none" />
        </svg>
        {ISLANDS.map((isl, i) => (
          <button
            key={isl.id}
            className={`island-node ${isl.open ? 'open' : 'locked'} ${isl.id === currentIsland ? 'current' : ''}`}
            style={{ top: `${[38, 12, 26, 10, 30][i]}%` }}
            onClick={() => {
              sfx('tap');
              groupRefs.current[isl.id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            <span className="island-emoji">{isl.open ? isl.emoji : '🔒'}</span>
            <span className="island-name">{isl.name}</span>
            {isl.id === currentIsland && <span className="island-marker">📍</span>}
          </button>
        ))}
      </section>

      <h2 className="section-title">选一关</h2>
      {ISLANDS.map((isl) => (
        <div key={isl.id} className={`island-group ${isl.open ? '' : 'locked'}`} ref={(el) => { groupRefs.current[isl.id] = el; }}>
          <h3 className="island-title">
            <span className="dot-mark" /> 第{isl.id}座岛 · {isl.name}
            {!isl.open && <span className="soon">即将开放</span>}
          </h3>
          <div className="level-grid">
            {isl.levelIds.map((lid) => {
              const lv = levelById(lid);
              if (!lv) {
                return (
                  <div key={lid} className="level-card coming">
                    <div className="lv-meta">第{lid}关 · 5个字</div>
                    <div className="lv-title">敬请期待</div>
                    <div className="lv-chars">？ ？ ？ ？ ？</div>
                    <div className="lv-status"><LockIcon size={16} /> 新岛屿正在建造中</div>
                  </div>
                );
              }
              const done = save.completedLevels.includes(lid);
              const unlocked = isLevelUnlocked(save, lid);
              return (
                <button
                  key={lid}
                  className={`level-card ${done ? 'done' : ''} ${unlocked ? '' : 'locked'} ${nextLevel?.id === lid ? 'next' : ''}`}
                  disabled={!unlocked}
                  onClick={() => startLevel(lid)}
                >
                  <div className="lv-meta">第{lid}关 · 5个字</div>
                  <div className="lv-title">{lv.title}</div>
                  <div className="lv-chars">{lv.charIds.map((c) => CHARS[c].hanzi).join(' ')}</div>
                  <div className="lv-status">
                    {done ? '✓ 已完成 · 可再玩' : unlocked ? '开始闯关 ▶' : <><LockIcon size={16} /> 先完成上一关</>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <p className="footer-note">原创插画演示版 · 进度自动保存在本机</p>
    </div>
  );
}
