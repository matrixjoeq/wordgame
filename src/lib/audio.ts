import { useSyncExternalStore } from 'react';
import manifest from '../content/audio-manifest.json';
import { getSave } from './save';

function signal<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(v: T) {
      if (v === value) return;
      value = v;
      listeners.forEach((l) => l());
    },
    use: () =>
      useSyncExternalStore(
        (cb) => {
          listeners.add(cb);
          return () => listeners.delete(cb);
        },
        () => value,
      ),
  };
}

const speakingSignal = signal(false);
const setSpeaking = speakingSignal.set;
export const useSpeaking = speakingSignal.use;

// Set while a line could not be played because the browser wants a fresh tap first.
const needsTapSignal = signal(false);
export const useNeedsTap = needsTapSignal.use;

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
function withTimeout<T, F>(p: Promise<T>, ms: number, fallback: F): Promise<T | F> {
  return Promise.race([p, wait(ms).then(() => fallback)]);
}

// ---- Bundled recordings (voice mode "natural") ----

type Recording = { file: string; ms: number };
const RECORDINGS = manifest.lines as Record<string, Recording>;
const AUDIO_BASE = `${import.meta.env.BASE_URL}audio/`;

export const RECORDED_VOICE = manifest.voice;
export const hasRecording = (text: string) => text in RECORDINGS;

/** How a clip attempt ended. "blocked" means the browser refused to play without a new tap. */
type Outcome = 'ended' | 'interrupted' | 'blocked' | 'missing' | 'failed';

export const TIMING = {
  /** How long a suspended AudioContext may take to start running before we treat it as blocked… */
  resumeMs: 1000,
  /** …or, shortly after a tap resumed it, while the output device opens (Firefox can take ~2 s). */
  resumeAfterTapMs: 3000,
  /** A started clip whose clock hasn't moved by then is stuck. */
  startMs: 1500,
  /** Fetch + decode budget for one clip. */
  loadMs: 8000,
  /** The media element must report progress within this (includes the network). */
  mediaStartMs: 5000,
  /** Web Speech that hasn't started by then is not going to. */
  synthStartMs: 2500,
};

// The clip playing right now, on whichever engine; stop() ends it as "interrupted".
let current: { stop(): void } | undefined;

// -- Web Audio engine --
// Preferred: once an AudioContext is resumed inside a tap it keeps running, so later timer-driven
// narration plays even where every <audio>.play() outside a gesture is refused (Xiaomi/MIUI browser,
// WeChat X5) and nothing can be taken over by a browser's own media player. Decoding also ignores
// the server's Content-Type (GitHub Pages sends the non-standard audio/mp3).

type AudioContextCtor = typeof AudioContext;
const AudioCtx: AudioContextCtor | undefined =
  typeof window === 'undefined' ? undefined : window.AudioContext || (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };
const nav = typeof navigator === 'undefined' ? undefined : (navigator as AudioSessionNavigator);
const appleTouch = !!nav && (/iP(hone|ad|od)/.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1));
// iOS mutes Web Audio with the ring/silent switch unless the page can declare a playback session
// (Safari 16.4+); older iOS keeps the media element, which ignores the switch.
const useWebAudio = !!AudioCtx && !(appleTouch && !(nav && 'audioSession' in nav));

let ctx: AudioContext | undefined;
function getCtx() {
  if (!ctx && AudioCtx) {
    try {
      ctx = new AudioCtx();
      if (nav?.audioSession) nav.audioSession.type = 'playback';
    } catch {
      return undefined;
    }
  }
  return ctx;
}
const isRunning = (c: AudioContext) => c.state === 'running';
let lastTapResume = -Infinity;

async function ensureRunning(c: AudioContext) {
  if (isRunning(c)) return true;
  // Outside a tap a locked context's resume() may never settle; opening the output device can also
  // take a while after the tap that resumed it, so wait for the state to flip rather than for resume().
  let onChange: (() => void) | undefined;
  const ran = new Promise<void>((r) => {
    onChange = () => isRunning(c) && r();
    c.addEventListener('statechange', onChange);
    c.resume().then(onChange, () => {});
    onChange();
  });
  const sinceTap = performance.now() - lastTapResume;
  await withTimeout(ran, sinceTap < 5000 ? TIMING.resumeAfterTapMs : TIMING.resumeMs, undefined);
  c.removeEventListener('statechange', onChange!);
  return isRunning(c);
}

type Loaded = AudioBuffer | 'missing' | 'failed';
const MAX_BUFFERS = 60;
const buffers = new Map<string, Promise<Loaded>>();

async function fetchClip(file: string): Promise<ArrayBuffer | 'missing' | 'failed'> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch(AUDIO_BASE + file);
      if (r.ok) return await r.arrayBuffer();
      if (r.status >= 400 && r.status < 500) return 'missing';
    } catch {
      // network hiccup: retry once
    }
  }
  return 'failed';
}

function decode(c: AudioContext, data: ArrayBuffer) {
  // Older Safari only supports the callback form.
  return new Promise<AudioBuffer>((resolve, reject) => {
    c.decodeAudioData(data, resolve, reject)?.catch?.(reject);
  });
}

function loadBuffer(c: AudioContext, file: string): Promise<Loaded> {
  let p = buffers.get(file);
  if (p) buffers.delete(file);
  else
    p = fetchClip(file).then((data): Loaded | Promise<Loaded> => (typeof data === 'string' ? data : decode(c, data).catch(() => 'failed' as const)));
  buffers.set(file, p);
  while (buffers.size > MAX_BUFFERS) buffers.delete(buffers.keys().next().value!);
  const mine = p;
  p.then((r) => typeof r === 'string' && buffers.get(file) === mine && buffers.delete(file));
  return p;
}

function playBuffer(c: AudioContext, buf: AudioBuffer): Promise<Outcome> {
  return new Promise((resolve) => {
    const src = c.createBufferSource();
    src.buffer = buf;
    src.connect(c.destination);
    const t0 = c.currentTime;
    let done = false;
    const finish = (o: Outcome, natural = false) => {
      if (done) return;
      done = true;
      clearTimeout(check);
      clearTimeout(cap);
      src.onended = null;
      if (current === handle) current = undefined;
      if (!natural) {
        try {
          src.stop();
        } catch {
          // never started
        }
      }
      src.disconnect();
      resolve(o);
    };
    const handle = { stop: () => finish('interrupted') };
    current?.stop();
    current = handle;
    src.onended = () => finish('ended', true);
    const check = setTimeout(() => {
      if (!isRunning(c)) finish('blocked');
      else if (c.currentTime <= t0) finish('failed');
    }, TIMING.startMs);
    // Some engines drop 'ended' when the output is interrupted; don't hang the flow.
    const cap = setTimeout(() => finish('ended'), buf.duration * 1000 + TIMING.startMs + 2000);
    try {
      src.start();
    } catch {
      finish('failed');
    }
  });
}

// -- Media element engine --
// One shared element: browsers that unlock media per element (iOS, Android WebView) then keep
// letting it play once it has been played inside a tap.

let player: HTMLAudioElement | undefined;
let priming = false;
let primed = false;
function getPlayer() {
  if (!player && typeof Audio !== 'undefined') {
    player = new Audio();
    player.preload = 'auto';
  }
  return player;
}

function playElement(rec: Recording): Promise<Outcome> {
  const a = getPlayer();
  if (!a) return Promise.resolve('failed');
  return new Promise((resolve) => {
    let done = false;
    const finish = (o: Outcome) => {
      if (done) return;
      done = true;
      clearTimeout(check);
      clearTimeout(cap);
      a.removeEventListener('ended', onEnded);
      a.removeEventListener('error', onError);
      if (current === handle) current = undefined;
      if (o === 'failed' || o === 'blocked') a.pause();
      resolve(o);
    };
    const handle = { stop: () => finish('interrupted') };
    const onEnded = () => finish('ended');
    const onError = () => finish('failed');
    current?.stop();
    current = handle;
    a.addEventListener('ended', onEnded);
    a.addEventListener('error', onError);
    // A play() that neither starts nor fails (stalled network, a hijacked element) must not count as played.
    const check = setTimeout(() => a.currentTime === 0 && finish('failed'), TIMING.mediaStartMs);
    const cap = setTimeout(() => finish(a.currentTime > 0 ? 'ended' : 'failed'), rec.ms + TIMING.mediaStartMs + 2000);
    priming = false;
    a.src = AUDIO_BASE + rec.file;
    try {
      a.play()?.catch((e: DOMException) => finish(e?.name === 'NotAllowedError' ? 'blocked' : 'failed'));
    } catch {
      finish('failed');
    }
  });
}

/** Web Audio first, then the shared element (retried once); "interrupted" when something else took over. */
async function playRecording(rec: Recording, myToken: number): Promise<Outcome> {
  let blocked = false;
  const c = useWebAudio ? getCtx() : undefined;
  if (c) {
    const loading = withTimeout(loadBuffer(c, rec.file), TIMING.loadMs, 'failed' as const);
    if (await ensureRunning(c)) {
      const buf = await loading;
      if (myToken !== token) return 'interrupted';
      if (buf === 'missing') return 'missing';
      if (buf !== 'failed') {
        const o = await playBuffer(c, buf);
        if (o === 'ended' || o === 'interrupted') return o;
        blocked = o === 'blocked';
      }
    } else blocked = true;
    if (myToken !== token) return 'interrupted';
  }
  for (let attempt = 0; attempt < 2; attempt++) {
    const o = await playElement(rec);
    if (o === 'ended' || o === 'interrupted') return o;
    if (myToken !== token) return 'interrupted';
    if (o === 'blocked') return 'blocked';
  }
  return blocked ? 'blocked' : 'failed';
}

function stopRecording() {
  current?.stop();
  // Pausing the element while the unlock clip starts would abort the unlock.
  if (player && !priming && !player.paused) player.pause();
}

const warmed = new Set<string>();
/** Fetch (and decode) upcoming clips so playback starts instantly. */
export function preloadSpeech(texts: string[]) {
  if (getSave().voiceMode !== 'natural' || typeof fetch === 'undefined') return;
  const c = useWebAudio ? getCtx() : undefined;
  for (const t of texts) {
    const rec = RECORDINGS[t];
    if (!rec) continue;
    if (c) {
      loadBuffer(c, rec.file);
    } else if (!warmed.has(rec.file)) {
      warmed.add(rec.file);
      fetch(AUDIO_BASE + rec.file).catch(() => warmed.delete(rec.file));
    }
  }
}

// ---- Web Speech (voice mode "system", and fallback when a recording can't be played) ----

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

type SynthResult = 'spoken' | 'blocked' | 'failed';

function speakSynth(text: string, mode: 'natural' | 'system', myToken: number): Promise<SynthResult> {
  return new Promise((resolve) => {
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined' || myToken !== token) return resolve('failed');
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    const v = pickVoice(mode);
    if (v) u.voice = v;
    u.rate = mode === 'natural' ? 0.8 : 0.7;
    u.pitch = mode === 'natural' ? 1.15 : 1;
    let done = false;
    let started = false;
    const finish = (r: SynthResult) => {
      if (done) return;
      done = true;
      clearTimeout(startTimer);
      clearTimeout(endTimer);
      resolve(r);
    };
    // Engines with no usable voice often never fire any event; don't hang the flow.
    const startTimer = setTimeout(() => {
      if (started) return;
      finish('failed');
      synth.cancel();
    }, TIMING.synthStartMs);
    const endTimer = setTimeout(() => finish(started ? 'spoken' : 'failed'), 1200 + text.length * 380);
    u.onstart = () => {
      started = true;
    };
    u.onend = () => finish('spoken');
    u.onerror = (e) => finish(e.error === 'not-allowed' ? 'blocked' : e.error === 'interrupted' || e.error === 'canceled' ? 'spoken' : 'failed');
    try {
      synth.speak(u);
    } catch {
      finish('failed');
    }
  });
}

async function speakOne(text: string, myToken: number): Promise<'done' | 'needs-tap'> {
  const mode = getSave().voiceMode;
  if (mode === 'mute' || myToken !== token) return 'done';
  let blocked = false;
  if (mode === 'natural') {
    const rec = RECORDINGS[text];
    if (rec) {
      const o = await playRecording(rec, myToken);
      if (o === 'ended' || o === 'interrupted' || myToken !== token) return 'done';
      blocked = o === 'blocked';
    }
  }
  const r = await speakSynth(text, mode, myToken);
  if (myToken !== token) return 'done';
  return r === 'blocked' || (blocked && r !== 'spoken') ? 'needs-tap' : 'done';
}

// ---- "Tap to hear" ----

let tapWaiter: ((tapped: boolean) => void) | undefined;

function waitForTap(myToken: number) {
  return new Promise<boolean>((resolve) => {
    tapWaiter = (tapped) => {
      tapWaiter = undefined;
      needsTapSignal.set(false);
      resolve(tapped && myToken === token);
    };
    needsTapSignal.set(true);
  });
}

/** For the "tap to hear" button's click handler: unlock audio inside the tap and replay the blocked line. */
export function resumeAfterTap() {
  unlockAudio();
  tapWaiter?.(true);
}

/**
 * Speak a sequence of phrases; any new call interrupts the previous one.
 * Resolves true if the sequence ran to the end (or the voice is muted), false if something else took over.
 * When the browser blocks playback the sequence waits on the "tap to hear" button, then carries on.
 */
export async function speak(...texts: string[]): Promise<boolean> {
  const my = ++token;
  tapWaiter?.(false);
  stopRecording();
  synth?.cancel();
  if (getSave().voiceMode === 'mute') {
    setSpeaking(false);
    return true;
  }
  setSpeaking(true);
  for (let i = 0; i < texts.length; i++) {
    if (my !== token) return false;
    if ((await speakOne(texts[i], my)) === 'needs-tap') {
      if (my !== token) return false;
      setSpeaking(false);
      if (!(await waitForTap(my))) return false;
      setSpeaking(true);
      i--;
      continue;
    }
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
  tapWaiter?.(false);
  stopRecording();
  synth?.cancel();
  setSpeaking(false);
}

// ---- Autoplay unlock ----

let synthPrimed = false;
/**
 * Runs inside every tap until audio is unlocked: resumes Web Audio and primes the shared element,
 * so later timer-driven speech is allowed. Kept installed because a scroll is not a tap, and
 * browsers suspend audio again after the page has been in the background.
 */
function unlockAudio() {
  const c = getCtx();
  if (c && !isRunning(c)) {
    c.resume().catch(() => {});
    lastTapResume = performance.now();
    // iOS only starts the output once a sound is started inside the gesture.
    try {
      const s = c.createBufferSource();
      s.buffer = c.createBuffer(1, 1, 22050);
      s.connect(c.destination);
      s.start(0);
    } catch {
      // ignore
    }
  }
  const a = getPlayer();
  if (a && !primed && !priming && a.paused) {
    priming = true;
    a.src = AUDIO_BASE + manifest.silence;
    try {
      a.play()
        ?.then(() => (primed = true))
        .catch(() => {})
        .finally(() => (priming = false));
    } catch {
      priming = false;
    }
  }
  if (synth && !synthPrimed && getSave().voiceMode !== 'mute' && typeof SpeechSynthesisUtterance !== 'undefined') {
    synthPrimed = true;
    synth.speak(new SpeechSynthesisUtterance(''));
  }
}

export function installAudioUnlock() {
  if (typeof window === 'undefined') return;
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) {
    window.addEventListener(e, unlockAudio, { capture: true, passive: true });
  }
}

// ---- Sound effects ----

function ac() {
  const c = getCtx();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
  return c;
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
