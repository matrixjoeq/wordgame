// Page instrumentation shared by the audio e2e scripts. Pass to page.addInitScript(audioProbe).
// Records one stream of { ev: 'playing' | 'ended' | 'blocked', src, engine } in window.__audio for both
// engines (Web Audio buffers are tagged with the mp3 they were decoded from), Web Speech texts in
// window.__synth, and the most clips ever audible at once in window.__maxConcurrent.
export function audioProbe() {
  const log = (window.__audio = []);
  window.__synth = [];
  window.__maxConcurrent = 0;
  let active = 0;
  let live = [];
  const name = (url) => String(url ?? '').split('/audio/')[1];
  const on = (others = 0) => (window.__maxConcurrent = Math.max(window.__maxConcurrent, ++active + others));
  const off = () => active--;

  const origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (!this.__probed) {
      this.__probed = true;
      this.addEventListener('playing', () => {
        log.push({ ev: 'playing', src: name(this.currentSrc), engine: 'element' });
        if (name(this.currentSrc) !== 'silence.mp3') on(live.filter((n) => !n.__stopped).length);
      });
      this.addEventListener('pause', () => name(this.currentSrc) !== 'silence.mp3' && off());
      this.addEventListener('ended', () => log.push({ ev: 'ended', src: name(this.currentSrc), engine: 'element' }));
    }
    const p = origPlay.call(this);
    p?.catch?.((e) => e?.name === 'NotAllowedError' && log.push({ ev: 'blocked', src: name(this.src), engine: 'element' }));
    return p;
  };

  const urlOf = new WeakMap();
  const origFetch = window.fetch;
  window.fetch = async (...args) => {
    const r = await origFetch(...args);
    const url = String(args[0]?.url ?? args[0]);
    const read = r.arrayBuffer.bind(r);
    r.arrayBuffer = async () => {
      const b = await read();
      urlOf.set(b, url);
      return b;
    };
    return r;
  };
  const Base = window.BaseAudioContext ?? window.AudioContext;
  const origDecode = Base.prototype.decodeAudioData;
  Base.prototype.decodeAudioData = function (data, ok, err) {
    const url = urlOf.get(data);
    const tag = (buf) => (url && buf && urlOf.set(buf, url), buf);
    return origDecode.call(this, data, (b) => ok?.(tag(b)), err)?.then?.(tag);
  };
  // Overlap is judged on the audio clock: the app may start the next clip from the previous one's
  // onended handler, before this probe's own 'ended' listener runs.
  const origStart = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...args) {
    const src = name(urlOf.get(this.buffer));
    if (src) {
      const now = this.context.currentTime;
      log.push({ ev: 'playing', src, engine: 'webaudio', state: this.context.state, t: Math.round(performance.now()) });
      live = live.filter((n) => !n.__stopped && n.__endsAt > now + 0.02);
      this.__endsAt = now + this.buffer.duration;
      live.push(this);
      window.__maxConcurrent = Math.max(window.__maxConcurrent, live.length + active);
      this.addEventListener('ended', () => {
        if (!this.__stopped) log.push({ ev: 'ended', src, engine: 'webaudio', t: Math.round(performance.now()) });
      });
    }
    return origStart.apply(this, args);
  };
  const origStop = AudioBufferSourceNode.prototype.stop;
  AudioBufferSourceNode.prototype.stop = function (...args) {
    this.__stopped = true;
    return origStop.apply(this, args);
  };

  if (window.speechSynthesis) {
    const orig = speechSynthesis.speak.bind(speechSynthesis);
    speechSynthesis.speak = (u) => {
      window.__synth.push(u.text);
      orig(u);
    };
  }
}

// Stricter than any real browser setting: models the Xiaomi/MIUI and WeChat X5 behaviour where media may
// only start synchronously inside a tap. Every <audio>.play() and AudioContext.resume() outside a trusted
// tap handler is refused, and contexts created outside a tap start suspended.
export function strictGestureShim() {
  let inGesture = false;
  for (const ev of ['pointerup', 'touchend', 'click', 'keydown', 'mousedown']) {
    window.addEventListener(
      ev,
      (e) => {
        if (!e.isTrusted) return;
        inGesture = true;
        setTimeout(() => (inGesture = false), 0);
      },
      true,
    );
  }
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    return inGesture ? play.call(this) : Promise.reject(new DOMException('play() needs a tap', 'NotAllowedError'));
  };
  const resume = AudioContext.prototype.resume;
  AudioContext.prototype.resume = function () {
    return inGesture ? resume.call(this) : new Promise(() => {});
  };
  const Orig = window.AudioContext;
  window.AudioContext = class extends Orig {
    constructor(...args) {
      super(...args);
      if (!inGesture) this.suspend();
      (window.__contexts ??= []).push(this);
    }
  };
}

/** Clip names that played to the end. */
export const endedClips = (log) => log.filter((e) => e.ev === 'ended' && e.src && e.src !== 'silence.mp3').map((e) => e.src);
