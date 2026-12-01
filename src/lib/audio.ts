import { useSyncExternalStore } from 'react';
import { getSave } from './save';

let speaking = false;
const speakListeners = new Set<() => void>();
function setSpeaking(v: boolean) {
  speaking = v;
  speakListeners.forEach((l) => l());
}
export function useSpeaking() {
  return useSyncExternalStore(
    (cb) => {
      speakListeners.add(cb);
      return () => speakListeners.delete(cb);
    },
    () => speaking,
  );
}

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
let voices: SpeechSynthesisVoice[] = [];
function refreshVoices() {
  voices = synth?.getVoices() ?? [];
}
refreshVoices();
synth?.addEventListener?.('voiceschanged', refreshVoices);

const NATURAL_HINTS = /(xiaoxiao|xiaoyi|yunxi|natural|neural|online|google|tingting|meijia|lili)/i;

function zhVoices() {
  return voices.filter((v) => /^zh[-_](CN|Hans)/i.test(v.lang) || v.lang.toLowerCase() === 'zh');
}

export function pickVoice(mode: 'natural' | 'system') {
  const zh = zhVoices();
  if (mode === 'natural') return zh.find((v) => NATURAL_HINTS.test(v.name)) ?? zh[0];
  return zh.find((v) => v.localService) ?? zh[0];
}

export function voiceDescription(mode: 'natural' | 'system') {
  const v = pickVoice(mode);
  return v ? v.name : '浏览器默认中文语音';
}

let token = 0;

function speakOne(text: string, myToken: number): Promise<void> {
  return new Promise((resolve) => {
    const mode = getSave().voiceMode;
    if (!synth || mode === 'mute' || myToken !== token) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    const v = pickVoice(mode);
    if (v) u.voice = v;
    u.rate = mode === 'natural' ? 0.8 : 0.7;
    u.pitch = mode === 'natural' ? 1.15 : 1;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve();
    };
    // Some platforms (no installed voices) never fire onend; don't hang the flow.
    const timer = setTimeout(finish, 1200 + text.length * 380);
    u.onend = finish;
    u.onerror = finish;
    synth.speak(u);
  });
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Speak a sequence of phrases; any new call interrupts the previous one. */
export async function speak(...texts: string[]) {
  const my = ++token;
  synth?.cancel();
  if (getSave().voiceMode === 'mute') {
    setSpeaking(false);
    return;
  }
  setSpeaking(true);
  for (const t of texts) {
    if (my !== token) return;
    await speakOne(t, my);
    await wait(250);
  }
  if (my === token) setSpeaking(false);
}

export function stopSpeaking() {
  token++;
  synth?.cancel();
  setSpeaking(false);
}

let ctx: AudioContext | undefined;
function ac() {
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!C) return undefined;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.18) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime + start);
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start);
  o.stop(c.currentTime + start + dur + 0.05);
}

export type Sfx = 'tap' | 'correct' | 'wrong' | 'flip' | 'reveal' | 'star' | 'page' | 'unlock';

export function sfx(kind: Sfx) {
  if (getSave().voiceMode === 'mute') return;
  switch (kind) {
    case 'tap':
      tone(660, 0, 0.08, 'triangle', 0.1);
      break;
    case 'page':
      tone(520, 0, 0.07, 'triangle', 0.1);
      tone(780, 0.06, 0.08, 'triangle', 0.1);
      break;
    case 'correct':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.22, 'triangle'));
      break;
    case 'wrong':
      tone(330, 0, 0.18, 'sine', 0.14);
      tone(294, 0.16, 0.26, 'sine', 0.14);
      break;
    case 'flip':
      [400, 500, 600, 700, 800].forEach((f, i) => tone(f, i * 0.04, 0.06, 'square', 0.05));
      break;
    case 'reveal':
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.08, 0.35, 'triangle', 0.14));
      break;
    case 'star':
      tone(1319, 0, 0.12, 'triangle', 0.12);
      tone(1760, 0.08, 0.18, 'triangle', 0.12);
      break;
    case 'unlock':
      [392, 523, 659].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle', 0.14));
      break;
  }
}
