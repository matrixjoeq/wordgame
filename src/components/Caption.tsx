import { useEffect } from 'react';
import { clearCaption, skipNarration, useCaption } from '../lib/narration';
import { useSave } from '../lib/save';

/** The guidance line being spoken, as a light subtitle; tapping it skips ahead. */
export function Caption({ inline = false }: { inline?: boolean }) {
  const text = useCaption();
  const { showCaptions } = useSave();
  useEffect(() => () => clearCaption(), []);
  if (!text) return null;
  return (
    <button
      key={text}
      className={`caption ${inline ? 'inline' : ''} ${showCaptions ? '' : 'skip-only'}`}
      onClick={(e) => {
        e.stopPropagation();
        skipNarration();
      }}
      aria-label="跳过引导语"
    >
      {showCaptions && <span className="caption-text">{text}</span>}
      <span className="caption-skip">{showCaptions ? '⏭' : '跳过 ⏭'}</span>
    </button>
  );
}
