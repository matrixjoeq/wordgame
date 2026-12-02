import { DinoArt } from '../art/Dino';
import type { DinoCard } from '../content/cards';
import { RARITY_INFO } from '../content/content';

export function DinoCardView({ card, big, count }: { card: DinoCard; big?: boolean; count?: number }) {
  const r = RARITY_INFO[card.rarity];
  return (
    <div className={`dino-card r-${card.rarity} ${big ? 'big' : ''}`}>
      <span className="rarity-corner">{r.label} {'★'.repeat(r.stars)}</span>
      <DinoArt look={card.look} className="dino-card-art" />
      <div className="dino-card-plate">
        <div className="dino-card-name">
          {card.name}
          <CardCount count={count} />
        </div>
        <div className="dino-card-trait">{card.trait}</div>
      </div>
    </div>
  );
}

/** "× N" after a card's name, only once the child has more than one copy. */
export function CardCount({ count }: { count?: number }) {
  return count && count > 1 ? <span className="card-count">× {count}</span> : null;
}

export function CardBack({ big }: { big?: boolean }) {
  return (
    <div className={`dino-card card-back ${big ? 'big' : ''}`}>
      <svg viewBox="0 0 100 120" className="back-egg" aria-hidden>
        <ellipse cx="50" cy="62" rx="34" ry="44" fill="#f4ead2" />
        <circle cx="34" cy="40" r="5" fill="#d9c9a4" />
        <circle cx="68" cy="80" r="6" fill="#d9c9a4" />
        <circle cx="62" cy="34" r="3.5" fill="#d9c9a4" />
        <text x="50" y="76" textAnchor="middle" fontSize="44" fontWeight="900" fill="#c9b48a">?</text>
      </svg>
      <div className="back-title">神秘恐龙卡</div>
      <div className="back-sub">通关后翻牌揭晓</div>
    </div>
  );
}
