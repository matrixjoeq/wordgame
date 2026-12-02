import { useSyncExternalStore } from 'react';
import manifest from '../content/audio-manifest.json';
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

// ---- Bundled recordings (voice mode "natural") ----

type Recording = { file: string; ms: number };
const RECORDINGS = manifest.lines as Record<string, Recording>;
const AUDIO_BASE = `${import.meta.env.BASE_URL}audio/`;

export const RECORDED_VOICE = manifest.voice;
export const hasRecording = (text: string) => text in RECORDINGS;

// One shared element: iOS only lets an element play without a tap once it has
// been played inside one, so reusing it keeps auto-read prompts working.
let player: HTMLAudioElement | undefined;
function getPlayer() {
  if (!player && typeof Audio !== 'undefined') {
    player = new Audio();
    player.preload = 'auto';
  }
  return player;
}

let interruptPlayback: (() => void) | undefined;

/** Resolves true when the clip played to the end (or was interrupted), false if it couldn't be played. */
function playRecording(rec: Recording): Promise<boolean> {
  const a = getPlayer();
  if (!a) return Promise.resolve(false);
  return new Promise((resolve) => {
    let done = false;
    const finish = (ok: boolean) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      a.removeEventListener('ended', onEnded);
      a.removeEventListener('error', onError);
      if (interruptPlayback === interrupt) interruptPlayback = undefined;
      resolve(ok);
    };
    const onEnded = () => finish(true);
    const onError = () => finish(false);
    const interrupt = () => finish(true);
    // Guard against a stalled network or a missing 'ended' event.
    const timer = setTimeout(() => finish(true), rec.ms + 4000);
    interruptPlayback?.();
    interruptPlayback = interrupt;
    a.addEventListener('ended', onEnded);
    a.addEventListener('error', onError);
    a.src = AUDIO_BASE + rec.file;
    a.play().catch((e: DOMException) => finish(e.name === 'AbortError'));
  });
}

function stopRecording() {
  player?.pause();
  interruptPlayback?.();
}

const warmed = new Set<string>();
/** Fetch upcoming clips into the HTTP cache so playback starts instantly. */
export function preloadSpeech(texts: string[]) {
  if (getSave().voiceMode !== 'natural' || typeof fetch === 'undefined') return;
  for (const t of texts) {
    const rec = RECORDINGS[t];
    if (!rec || warmed.has(rec.file)) continue;
    warmed.add(rec.file);
    fetch(AUDIO_BASE + rec.file).catch(() => warmed.delete(rec.file));
  }
}

// ---- Web Speech (voice mode "system", and fallback for unrecorded text) ----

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

export function systemVoiceName() {
  return pickVoice('system')?.name ?? '浏览器默认中文语音';
}

let token = 0;

function speakSynth(text: string, mode: 'natural' | 'system', myToken: number): Promise<void> {
  return new Promise((resolve) => {
    if (!synth || myToken !== token) return resolve();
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

async function speakOne(text: string, myToken: number) {
  const mode = getSave().voiceMode;
  if (mode === 'mute' || myToken !== token) return;
  if (mode === 'natural') {
    const rec = RECORDINGS[text];
    if (rec && (await playRecording(rec))) return;
    if (myToken !== token) return;
  }
  await speakSynth(text, mode, myToken);
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Speak a sequence of phrases; any new call interrupts the previous one.
 * Resolves true if the sequence ran to the end (or the voice is muted), false if something else took over.
 */
export async function speak(...texts: string[]): Promise<boolean> {
  const my = ++token;
  stopRecording();
  synth?.cancel();
  if (getSave().voiceMode === 'mute') {
    setSpeaking(false);
    return true;
  }
  setSpeaking(true);
  for (const [i, t] of texts.entries()) {
    if (my !== token) return false;
    await speakOne(t, my);
    if (i < texts.length - 1) await wait(220);
  }
  if (my !== token) return false;
  setSpeaking(false);
  return true;
}

/** Changes whenever speech is started or stopped, so callers can tell whether anything took over meanwhile. */
export const speechEpoch = () => token;

export function stopSpeaking() {
  token++;
  stopRecording();
  synth?.cancel();
  setSpeaking(false);
}

// ---- Autoplay unlock ----

let unlocked = false;
/** Prime audio output on the first tap so later, timer-driven speech is allowed (iOS Safari, Chrome autoplay policy). */
export function installAudioUnlock() {
  if (typeof window === 'undefined') return;
  const events = ['touchend', 'click', 'keydown'] as const;
  const unlock = () => {
    if (unlocked) return;
    unlocked = true;
    events.forEach((e) => window.removeEventListener(e, unlock, true));
    const a = getPlayer();
    if (a && a.paused) {
      a.src = AUDIO_BASE + manifest.silence;
      a.play().catch(() => {});
    }
    if (synth && getSave().voiceMode === 'system') synth.speak(new SpeechSynthesisUtterance(''));
    ac();
  };
  events.forEach((e) => window.addEventListener(e, unlock, true));
}

// ---- Sound effects ----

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
