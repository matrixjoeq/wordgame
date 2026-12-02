import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { speak } from './audio';
import { narrate, skipNarration, useCaption } from './narration';
import { updateSave } from './save';

vi.mock('react', async (orig) => ({ ...(await orig<typeof import('react')>()), useSyncExternalStore: (_: unknown, get: () => unknown) => get() }));

// With the voice muted no audio API is touched, so the flow logic can run in plain Node.
describe('narrate (muted)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    updateSave((s) => ({ ...s, voiceMode: 'mute' }));
  });
  afterEach(() => vi.useRealTimers());

  it('shows the caption while the line lasts, then carries on', async () => {
    const p = narrate('欢迎来到恐龙谷！');
    expect(useCaption()).toBe('欢迎来到恐龙谷！');
    await vi.advanceTimersByTimeAsync(10000);
    expect(await p).toBe(true);
    expect(useCaption()).toBeNull();
  });

  it('a tap on the caption skips ahead at once', async () => {
    const p = narrate('欢迎来到恐龙谷！');
    skipNarration();
    expect(useCaption()).toBeNull();
    expect(await p).toBe(true);
  });

  it('stops the flow when other speech takes over', async () => {
    const p = narrate('欢迎来到恐龙谷！');
    speak('大');
    await vi.advanceTimersByTimeAsync(10000);
    expect(await p).toBe(false);
  });

  it('a newer line replaces the older one', async () => {
    const first = narrate('第一句。');
    const second = narrate('第二句。');
    expect(useCaption()).toBe('第二句。');
    await vi.advanceTimersByTimeAsync(10000);
    expect(await first).toBe(false);
    expect(await second).toBe(true);
  });
});
