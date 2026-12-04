import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import manifest from '../content/audio-manifest.json';

vi.mock('react', async (orig) => ({ ...(await orig<typeof import('react')>()), useSyncExternalStore: (_: unknown, get: () => unknown) => get() }));

// Minimal stand-ins for the browser audio APIs, each switchable into the failure modes seen on real devices.
const env = {
  canResume: true,
  clockStuck: false,
  elementPlay: 'plays' as 'plays' | 'not-allowed' | 'stalls',
  synth: 'silent' as 'silent' | 'speaks' | 'not-allowed',
  status: {} as Record<string, number>,
  sources: [] as FakeSource[],
  elementPlays: [] as string[],
  spoken: [] as string[],
};

class FakeSource {
  buffer: { duration: number } | null = null;
  onended: (() => void) | null = null;
  stopped = false;
  ctx: FakeContext;
  constructor(ctx: FakeContext) {
    this.ctx = ctx;
  }
  connect() {}
  disconnect() {}
  start() {
    if (!this.buffer?.duration) return;
    env.sources.push(this);
    if (this.ctx.state === 'running' && !env.clockStuck) setTimeout(() => !this.stopped && this.onended?.(), this.buffer.duration * 1000);
  }
  stop() {
    this.stopped = true;
  }
}

class FakeContext extends EventTarget {
  state: 'suspended' | 'running' = 'suspended';
  destination = {};
  get currentTime() {
    return this.state === 'running' && !env.clockStuck ? Date.now() / 1000 : 0;
  }
  resume() {
    if (!env.canResume) return new Promise<void>(() => {});
    this.state = 'running';
    this.dispatchEvent(new Event('statechange'));
    return Promise.resolve();
  }
  decodeAudioData(_: ArrayBuffer, ok: (b: { duration: number }) => void) {
    const b = { duration: 0.5 };
    ok(b);
    return Promise.resolve(b);
  }
  createBufferSource() {
    return new FakeSource(this);
  }
  createBuffer() {
    return { duration: 0 };
  }
}

class FakeAudio extends EventTarget {
  src = '';
  paused = true;
  currentTime = 0;
  preload = '';
  play() {
    const file = this.src.split('/audio/')[1];
    if (env.elementPlay === 'not-allowed') return Promise.reject(new DOMException('needs a tap', 'NotAllowedError'));
    this.paused = false;
    if (file !== manifest.silence) env.elementPlays.push(file);
    if (env.elementPlay === 'plays') {
      setTimeout(() => (this.currentTime = 0.1), 50);
      setTimeout(() => this.dispatchEvent(new Event('ended')), 500);
    }
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
  }
}

class FakeUtterance {
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  text: string;
  constructor(text: string) {
    this.text = text;
  }
}

const fakeSynth = {
  getVoices: () => [],
  addEventListener() {},
  cancel() {},
  speak(u: FakeUtterance) {
    if (!u.text) return;
    env.spoken.push(u.text);
    if (env.synth === 'speaks') {
      setTimeout(() => u.onstart?.(), 10);
      setTimeout(() => u.onend?.(), 300);
    } else if (env.synth === 'not-allowed') setTimeout(() => u.onerror?.({ error: 'not-allowed' }), 10);
  },
};

const fileOf = (text: string) => (manifest.lines as Record<string, { file: string }>)[text].file;

async function load() {
  vi.resetModules();
  const save = await import('./save');
  save.updateSave((s) => ({ ...s, voiceMode: 'natural' }));
  return { audio: await import('./audio'), narration: await import('./narration') };
}

beforeEach(() => {
  vi.useFakeTimers();
  Object.assign(env, { canResume: true, clockStuck: false, elementPlay: 'plays', synth: 'silent', status: {}, sources: [], elementPlays: [], spoken: [] });
  vi.stubGlobal('window', { AudioContext: FakeContext, speechSynthesis: fakeSynth });
  vi.stubGlobal('Audio', FakeAudio);
  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
  vi.stubGlobal('fetch', async (url: string) => {
    const status = env.status[url.split('/audio/')[1]] ?? 200;
    return { ok: status < 300, status, arrayBuffer: async () => new ArrayBuffer(8) };
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('speak (natural voice)', () => {
  it('plays recordings through Web Audio once a tap has resumed the context', async () => {
    const { audio } = await load();
    const p = audio.speak('大', '大恐龙');
    await vi.advanceTimersByTimeAsync(5000);
    expect(await p).toBe(true);
    expect(env.sources.map((s) => s.stopped)).toEqual([false, false]);
    expect(env.elementPlays).toEqual([]);
    expect(env.spoken).toEqual([]);
  });

  it('a new line interrupts the one playing', async () => {
    const { audio } = await load();
    const first = audio.speak('大恐龙走路咚咚响。');
    await vi.advanceTimersByTimeAsync(100);
    const second = audio.speak('大');
    await vi.advanceTimersByTimeAsync(5000);
    expect(await first).toBe(false);
    expect(await second).toBe(true);
    expect(env.sources[0].stopped).toBe(true);
  });

  it('falls back to the shared <audio> element when the Web Audio clock does not move', async () => {
    env.clockStuck = true;
    const { audio } = await load();
    const p = audio.speak('大');
    await vi.advanceTimersByTimeAsync(5000);
    expect(await p).toBe(true);
    expect(env.elementPlays).toEqual([fileOf('大')]);
    expect(env.spoken).toEqual([]);
  });

  it('retries a stalled element once, then uses Web Speech', async () => {
    env.clockStuck = true;
    env.elementPlay = 'stalls';
    env.synth = 'speaks';
    const { audio } = await load();
    const p = audio.speak('大');
    await vi.advanceTimersByTimeAsync(20000);
    expect(await p).toBe(true);
    expect(env.elementPlays).toEqual([fileOf('大'), fileOf('大')]);
    expect(env.spoken).toEqual(['大']);
    expect(audio.useNeedsTap()).toBe(false);
  });

  it('a missing recording goes to Web Speech without asking for a tap', async () => {
    env.status[fileOf('大')] = 404;
    const { audio } = await load();
    const p = audio.speak('大');
    await vi.advanceTimersByTimeAsync(10000);
    expect(await p).toBe(true);
    expect(env.sources).toEqual([]);
    expect(env.spoken).toEqual(['大']);
    expect(audio.useNeedsTap()).toBe(false);
  });
});

describe('blocked playback', () => {
  beforeEach(() => {
    env.canResume = false;
    env.elementPlay = 'not-allowed';
  });

  it('asks for a tap, then replays the line and carries on with the rest', async () => {
    const { audio } = await load();
    const p = audio.speak('大', '大恐龙');
    await vi.advanceTimersByTimeAsync(5000);
    expect(audio.useNeedsTap()).toBe(true);
    expect(env.spoken).toEqual(['大']);
    expect(env.sources).toEqual([]);

    env.canResume = true;
    audio.resumeAfterTap();
    expect(audio.useNeedsTap()).toBe(false);
    await vi.advanceTimersByTimeAsync(5000);
    expect(await p).toBe(true);
    expect(env.sources).toHaveLength(2);
  });

  it('does not ask for a tap when Web Speech could speak the line', async () => {
    env.synth = 'speaks';
    const { audio } = await load();
    const p = audio.speak('大');
    await vi.advanceTimersByTimeAsync(5000);
    expect(await p).toBe(true);
    expect(audio.useNeedsTap()).toBe(false);
  });

  it('asks for a tap when Web Speech itself is refused, even in system voice mode', async () => {
    env.synth = 'not-allowed';
    const { audio } = await load();
    (await import('./save')).updateSave((s) => ({ ...s, voiceMode: 'system' }));
    void audio.speak('大');
    await vi.advanceTimersByTimeAsync(1000);
    expect(audio.useNeedsTap()).toBe(true);
    audio.stopSpeaking();
  });

  it('stopping speech while waiting for the tap hides the hint and ends the sequence', async () => {
    const { audio } = await load();
    const p = audio.speak('大');
    await vi.advanceTimersByTimeAsync(5000);
    expect(audio.useNeedsTap()).toBe(true);
    audio.stopSpeaking();
    expect(await p).toBe(false);
    expect(audio.useNeedsTap()).toBe(false);
  });

  it('tapping the caption skips a narration line that is waiting for the tap', async () => {
    const { audio, narration } = await load();
    const p = narration.narrate('大');
    await vi.advanceTimersByTimeAsync(5000);
    expect(audio.useNeedsTap()).toBe(true);
    narration.skipNarration();
    expect(await p).toBe(true);
    expect(audio.useNeedsTap()).toBe(false);
  });
});
