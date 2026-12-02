import { useMemo, useState } from 'react';
import { CHARS, LEVELS, levelById } from '../content/content';
import { CARDS } from '../content/cards';
import { line } from '../content/lines';
import { RECORDED_VOICE, pickVoice, speak, stopSpeaking, systemVoiceName } from '../lib/audio';
import { shuffle } from '../lib/game';
import { pendingWrong, resetLevelProgress, resetSave, updateSave, useSave, type VoiceMode } from '../lib/save';
import { CloseIcon, SpeakerIcon } from './icons';
import { VOICE_LABEL } from './TopBar';

export type Focus = { levelId?: number; charId?: string };

const VOICE_NAMES: Record<string, string> = {
  'zh-CN-XiaoxiaoNeural': '晓晓',
  'zh-CN-XiaoyiNeural': '晓伊',
  'zh-CN-YunxiaNeural': '云夏',
  'zh-CN-YunxiNeural': '云希',
};
const RECORDED_VOICE_LABEL = VOICE_NAMES[RECORDED_VOICE] ?? RECORDED_VOICE;

let gatePassedAt = 0;
const GATE_MS = 5 * 60 * 1000;

function Gate({ onPass }: { onPass: () => void }) {
  const { a, b, options } = useMemo(() => {
    const a = 2 + Math.floor(Math.random() * 6);
    const b = 2 + Math.floor(Math.random() * 6);
    const wrong = new Set<number>();
    while (wrong.size < 3) {
      const w = a + b + Math.floor(Math.random() * 9) - 4;
      if (w !== a + b && w > 0) wrong.add(w);
    }
    return { a, b, options: shuffle([a + b, ...wrong]) };
  }, []);
  const [err, setErr] = useState(false);
  return (
    <div className="gate">
      <h3>家长验证</h3>
      <p>请家长回答：{a} + {b} = ?</p>
      <div className="gate-options">
        {options.map((o) => (
          <button
            key={o}
            className={`gate-btn ${err ? 'shake' : ''}`}
            onClick={() => {
              if (o === a + b) {
                gatePassedAt = Date.now();
                onPass();
              } else {
                setErr(true);
                setTimeout(() => setErr(false), 400);
              }
            }}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

function PlayRow({ label, text }: { label: string; text: string }) {
  return (
    <div className="play-row">
      <span className="play-label">{label}</span>
      <span className="play-text">{text}</span>
      <button className="mini-speaker" onClick={() => speak(text)} aria-label={`播放${label}`}>
        <SpeakerIcon size={18} />
      </button>
    </div>
  );
}

export function ParentModal({ focus, onClose }: { focus: Focus; onClose: () => void }) {
  const save = useSave();
  const [ok, setOk] = useState(Date.now() - gatePassedAt < GATE_MS);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmLevels, setConfirmLevels] = useState(false);
  const char = focus.charId ? CHARS[focus.charId] : undefined;
  const level = focus.levelId ? levelById(focus.levelId) : undefined;
  const wrong = pendingWrong(save);
  const owned = Object.keys(save.ownedCards).length;
  const hasZh = !!pickVoice('system');

  const setVoice = (m: VoiceMode) => {
    updateSave((s) => ({ ...s, voiceMode: m }));
    if (m !== 'mute') setTimeout(() => speak(line('voiceDemo')), 50);
    else stopSpeaking();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal parent-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="家长查看">
        <button className="modal-close" onClick={onClose} aria-label="关闭">
          <CloseIcon />
        </button>
        {!ok ? (
          <Gate onPass={() => setOk(true)} />
        ) : (
          <div className="parent-body">
            <h2>家长查看</h2>

            {char && (
              <section>
                <h4>当前的字</h4>
                <div className="parent-char">
                  <span className="parent-hanzi">{char.hanzi}</span>
                  <span className="parent-pinyin">{char.pinyin}</span>
                  {char.isPictographic && <span className="tag">象形字</span>}
                </div>
                <PlayRow label="单字" text={char.hanzi} />
                <PlayRow label="词语" text={char.word} />
                <PlayRow label="短句" text={char.sentence} />
                <PlayRow label="记一记" text={char.memoryHint} />
              </section>
            )}

            {level && (
              <section>
                <h4>本关信息</h4>
                <p>
                  第{level.id}关 · {level.title}：{level.charIds.map((c) => CHARS[c].hanzi).join(' ')}
                </p>
                <p className="muted">先「认一认」5 张字卡，再「闯一闯」8 道题（听音找字 / 看图找字 / 听句找字）。答错不扣分，会带孩子再看一遍。</p>
              </section>
            )}

            <section>
              <h4>声音</h4>
              <div className="seg">
                {(['natural', 'system', 'mute'] as VoiceMode[]).map((m) => (
                  <button key={m} className={save.voiceMode === m ? 'on' : ''} onClick={() => setVoice(m)}>
                    {VOICE_LABEL[m]}
                  </button>
                ))}
              </div>
              <p className="muted small">
                {save.voiceMode === 'mute'
                  ? '已静音（语音与音效都关闭）。'
                  : save.voiceMode === 'natural'
                    ? `当前使用：内置真人风格配音（${RECORDED_VOICE_LABEL}），所有设备听起来都一样，不需要安装语音包。`
                    : `当前使用：设备自带朗读（${systemVoiceName()}），声音因设备而异。`}
                {!hasZh && save.voiceMode === 'system' && ' 本设备未检测到中文语音包，朗读可能无声，可在系统设置中安装中文语音，或切换到「自然语音」。'}
              </p>
            </section>

            <section>
              <h4>提示</h4>
              <label className="switch-row">
                <input type="checkbox" checked={save.showHints} onChange={(e) => updateSave((s) => ({ ...s, showHints: e.target.checked }))} />
                在学习页显示「记一记」提示文字（方便家长念给孩子听）
              </label>
              <label className="switch-row">
                <input type="checkbox" checked={save.showCaptions} onChange={(e) => updateSave((s) => ({ ...s, showCaptions: e.target.checked }))} />
                显示引导语字幕（关卡故事、过渡语等，点一下字幕可跳过）
              </label>
              <ul className="howto">
                <li>图片右下角喇叭：听短句；点大字：听单字；词语旁小喇叭：听词语；灯泡：听「记一记」。</li>
                <li>图片左下角眼睛：遮住大字，让孩子看图猜一猜。</li>
                <li>每关先讲一段小故事，每个字出现时会说一句它和故事的关系；引导语播放时点一下字幕（或「跳过」）就能直接往下走。静音时字幕会多停留一会儿，方便家长念。</li>
                <li>答错的字会进「错字复习站」，下次学习时也会先复习一遍。</li>
                <li>每关第一次通关必得一张新恐龙卡（最后一关必得史诗或更稀有的卡），卡已集齐时改为普通抽卡；重玩通关或用 10 颗星星可以再抽，抽到重复卡会在图鉴里累计张数（如「×2」），并换 3 颗星星。</li>
              </ul>
            </section>

            <section>
              <h4>学习情况</h4>
              <div className="parent-stats">
                <div><b>{save.completedLevels.length}/{LEVELS.length}</b><span>已通关</span></div>
                <div><b>{save.knownChars.length}</b><span>认识的字</span></div>
                <div><b>{wrong.length}</b><span>待复习</span></div>
                <div><b>{owned}/{CARDS.length}</b><span>恐龙卡</span></div>
              </div>
              {save.knownChars.length > 0 && <p className="small">认识：{save.knownChars.map((c) => CHARS[c]?.hanzi).join(' ')}</p>}
              {wrong.length > 0 && (
                <p className="small">待复习：{wrong.map((c) => `${CHARS[c].hanzi}（错${save.wrongChars[c].count}次）`).join('、')}</p>
              )}
            </section>

            <section>
              <h4>演示与数据</h4>
              <label className="switch-row">
                <input type="checkbox" checked={save.unlockAll} onChange={(e) => updateSave((s) => ({ ...s, unlockAll: e.target.checked }))} />
                解锁全部已开放关卡（演示用）
              </label>
              {!confirmReset && !confirmLevels && (
                <div className="reset-row">
                  <button className="btn ghost" onClick={() => setConfirmLevels(true)}>仅重置关卡</button>
                  <button className="btn danger" onClick={() => setConfirmReset(true)}>重置进度</button>
                </div>
              )}
              {!confirmReset && !confirmLevels && (
                <p className="muted small">「仅重置关卡」让所有关卡回到未通关，可以从第 1 关重新玩；恐龙卡、星星、认识的字和错字记录都会保留，重新通关照样翻卡。</p>
              )}
              {confirmLevels && (
                <div className="confirm-row">
                  <span>确定把所有关卡重置为未通关吗？恐龙卡和星星会保留。</span>
                  <button
                    className="btn danger"
                    onClick={() => {
                      resetLevelProgress();
                      setConfirmLevels(false);
                      onClose();
                    }}
                  >
                    确定重置关卡
                  </button>
                  <button className="btn ghost" onClick={() => setConfirmLevels(false)}>取消</button>
                </div>
              )}
              {confirmReset && (
                <div className="confirm-row">
                  <span>确定清空所有进度、星星和恐龙卡吗？</span>
                  <button
                    className="btn danger"
                    onClick={() => {
                      resetSave();
                      setConfirmReset(false);
                      onClose();
                    }}
                  >
                    确定重置
                  </button>
                  <button className="btn ghost" onClick={() => setConfirmReset(false)}>取消</button>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
