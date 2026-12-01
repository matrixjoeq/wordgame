import { useState } from 'react';
import { DinoArt, MASCOT } from '../art/Dino';
import { line } from '../content/lines';
import { sfx, speak, stopSpeaking } from '../lib/audio';
import { updateSave, useSave, type VoiceMode } from '../lib/save';
import { MapIcon, MuteIcon, ParentIcon, SpeakerIcon, SystemVoiceIcon } from './icons';

const NEXT: Record<VoiceMode, VoiceMode> = { natural: 'system', system: 'mute', mute: 'natural' };
export const VOICE_LABEL: Record<VoiceMode, string> = { natural: '自然语音', system: '系统语音', mute: '静音' };

export function TopBar({ onMap, onParent, starPulse }: { onMap: () => void; onParent: () => void; starPulse: number }) {
  const save = useSave();
  const [toast, setToast] = useState<string | null>(null);

  const cycleVoice = () => {
    const next = NEXT[save.voiceMode];
    updateSave((s) => ({ ...s, voiceMode: next }));
    setToast(VOICE_LABEL[next]);
    setTimeout(() => setToast(null), 1400);
    if (next === 'mute') stopSpeaking();
    else {
      sfx('tap');
      speak(line('hello'));
    }
  };

  const VoiceIcon = save.voiceMode === 'natural' ? SpeakerIcon : save.voiceMode === 'system' ? SystemVoiceIcon : MuteIcon;

  return (
    <header className="topbar">
      <button className="icon-btn" onClick={onMap} aria-label="地图">
        <MapIcon />
      </button>
      <div className="brand" onClick={onMap}>
        <span className="brand-logo"><DinoArt look={MASCOT} /></span>
        <span className="brand-title">恐龙岛识字大冒险</span>
      </div>
      <div className="topbar-right">
        <span key={starPulse} className="star-chip pulse" aria-label="星星">★ {save.stars}</span>
        <button className={`icon-btn voice-${save.voiceMode}`} onClick={cycleVoice} aria-label={`声音：${VOICE_LABEL[save.voiceMode]}`}>
          <VoiceIcon />
        </button>
        <button className="icon-btn" onClick={onParent} aria-label="家长">
          <ParentIcon />
        </button>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </header>
  );
}
