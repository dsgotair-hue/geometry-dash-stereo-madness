import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { init, play, stop, restart, isSupported, _reset, _deps } from '../AudioManager.js';

// Helper to build a minimal mock AudioContext + source node
function makeMockAudioContext(decodeResult = null) {
  const mockSource = {
    buffer: null,
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    disconnect: vi.fn(),
  };

  const mockContext = {
    createBufferSource: vi.fn(() => mockSource),
    destination: {},
    decodeAudioData: vi.fn(() =>
      decodeResult !== null
        ? Promise.resolve(decodeResult)
        : Promise.reject(new Error('decode failed'))
    ),
  };

  // AudioContextClass constructor
  function MockAudioContext() { return mockContext; }

  return { MockAudioContext, mockContext, mockSource };
}

// Helper to build a mock HTMLAudioElement
function makeMockAudio() {
  const mockAudio = {
    loop: false,
    play: vi.fn().mockResolvedValue(undefined),
    pause: vi.fn(),
    currentTime: 0,
  };
  return mockAudio;
}

describe('AudioManager', () => {
  beforeEach(() => {
    _reset();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ── Requirement 7.5 ──────────────────────────────────────────────────────
  describe('init() — AudioContext unavailable', () => {
    it('falls back to <audio> element when AudioContext is undefined', async () => {
      const mockAudio = makeMockAudio();
      _deps.getAudioContext = () => undefined;
      _deps.createAudio = vi.fn(() => mockAudio);

      await init();

      expect(isSupported()).toBe(false);
      expect(_deps.createAudio).toHaveBeenCalledWith('./stereo-madness.mp3');
    });

    it('isSupported() returns false when AudioContext is unavailable', async () => {
      _deps.getAudioContext = () => undefined;
      _deps.createAudio = () => makeMockAudio();

      await init();

      expect(isSupported()).toBe(false);
    });
  });

  // ── Requirement 7.5 — AudioContext throws ────────────────────────────────
  describe('init() — AudioContext constructor throws', () => {
    it('falls back to <audio> when AudioContext constructor throws', async () => {
      _deps.getAudioContext = () => function AudioContext() { throw new Error('Not allowed'); };
      _deps.createAudio = () => makeMockAudio();

      await init();

      expect(isSupported()).toBe(false);
    });
  });

  // ── Requirement 7.2 — stop() ─────────────────────────────────────────────
  describe('stop()', () => {
    it('halts <audio> playback when using fallback', async () => {
      const mockAudio = makeMockAudio();
      _deps.getAudioContext = () => undefined;
      _deps.createAudio = () => mockAudio;

      await init(); // uses fallback
      play();
      stop();

      expect(mockAudio.pause).toHaveBeenCalled();
      expect(mockAudio.currentTime).toBe(0);
    });

    it('calls stop() on the source node when using Web Audio', async () => {
      const fakeBuffer = {};
      const { MockAudioContext, mockSource } = makeMockAudioContext(fakeBuffer);
      _deps.getAudioContext = () => MockAudioContext;
      _deps.fetchAudio = vi.fn().mockResolvedValue({
        ok: true,
        arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(8)),
      });

      await init();
      play();
      stop();

      expect(mockSource.stop).toHaveBeenCalled();
    });
  });

  // ── Requirement 7.3 — restart() ──────────────────────────────────────────
  describe('restart()', () => {
    it('resets <audio> to beginning and plays when using fallback', async () => {
      const mockAudio = makeMockAudio();
      _deps.getAudioContext = () => undefined;
      _deps.createAudio = () => mockAudio;

      await init();
      restart();

      // stop() sets currentTime to 0, then play() is called
      expect(mockAudio.currentTime).toBe(0);
      expect(mockAudio.play).toHaveBeenCalled();
    });

    it('creates a new source node each time restart() is called with Web Audio', async () => {
      const fakeBuffer = {};
      const { MockAudioContext, mockContext } = makeMockAudioContext(fakeBuffer);
      _deps.getAudioContext = () => MockAudioContext;
      _deps.fetchAudio = vi.fn().mockResolvedValue({
        ok: true,
        arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(8)),
      });

      await init();
      restart();
      restart();

      // createBufferSource called once per play() invocation (2 restarts = 2 plays)
      expect(mockContext.createBufferSource).toHaveBeenCalledTimes(2);
    });
  });

  // ── Graceful silent failure when audio file missing ───────────────────────
  describe('init() — audio file fails to load', () => {
    it('still initializes without throwing when fetch fails', async () => {
      const { MockAudioContext } = makeMockAudioContext();
      _deps.getAudioContext = () => MockAudioContext;
      _deps.fetchAudio = vi.fn().mockRejectedValue(new Error('Network error'));

      await expect(init()).resolves.toBeUndefined();
      expect(console.warn).toHaveBeenCalled();
      // isSupported stays true (Web Audio is available, just no file)
      expect(isSupported()).toBe(true);
    });
  });
});
