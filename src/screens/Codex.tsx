import { useState } from 'react';
import { CardBack, CardCount, DinoCardView } from '../components/DinoCardView';
import { ArrowLeft, CloseIcon } from '../components/icons';
import { CARDS, type DinoCard } from '../content/cards';
import { RARITY_INFO, RARITY_ORDER, type Rarity } from '../content/content';
import { cardLine } from '../content/lines';
import { sfx, speak } from '../lib/audio';
import { useSave } from '../lib/save';
import type { Nav } from '../App';

export function Codex({ go }: { go: Nav }) {
  const save = useSave();
  const [filter, setFilter] = useState<Rarity | null>(null);
  const [open, setOpen] = useState<DinoCard | null>(null);
  const owned = CARDS.filter((c) => save.ownedCards[c.id]).length;
  const complete = owned === CARDS.length;
  // Filtering only narrows collected cards by rarity; uncollected stay hidden so nothing is spoiled.
  const shown = CARDS.filter((c) => !filter || (save.ownedCards[c.id] && c.rarity === filter));

  return (
    <div className="page codex-page">
      <div className="page-head">
        <button className="link-btn" onClick={() => go({ name: 'home' })}>
          <ArrowLeft size={18} /> 返回地图
        </button>
        <div />
        <div />
      </div>
      <div className="codex-head">
        <h1>我的恐龙图鉴</h1>
        <span className="owned-pill">已收集 {owned} / {CARDS.length}</span>
      </div>
      <div className="rarity-filters">
        <button className={`rf all ${filter === null ? 'on' : ''}`} onClick={() => setFilter(null)}>全部</button>
        {RARITY_ORDER.map((r) => (
          <button key={r} className={`rf ${filter === r ? 'on' : ''}`} style={{ background: RARITY_INFO[r].color }} onClick={() => { sfx('tap'); setFilter(filter === r ? null : r); }}>
            {RARITY_INFO[r].label}
          </button>
        ))}
      </div>
      {complete && <div className="complete-banner pop">🎉 太厉害了！24 张恐龙卡全部集齐啦！</div>}
      {filter && shown.length === 0 && <p className="muted center">还没有{RARITY_INFO[filter].label}卡，继续闯关去抽吧！</p>}

      <div className="codex-grid">
        {shown.map((c) => {
          const n = save.ownedCards[c.id];
          return n ? (
            <button key={c.id} className="codex-cell" onClick={() => { sfx('flip'); setOpen(c); speak(cardLine(c)); }}>
              <DinoCardView card={c} />
              <span className="cell-label">
                {c.name}
                <CardCount count={n} />
              </span>
            </button>
          ) : (
            <div key={c.id} className="codex-cell locked">
              <CardBack />
              <span className="cell-label muted">? 未收集</span>
            </div>
          );
        })}
      </div>

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(null)}>
          <div className="modal card-modal pop" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setOpen(null)} aria-label="关闭">
              <CloseIcon />
            </button>
            <DinoCardView card={open} big count={save.ownedCards[open.id]} />
            <p className="center muted">已拥有 {save.ownedCards[open.id]} 张</p>
          </div>
        </div>
      )}
    </div>
  );
}
