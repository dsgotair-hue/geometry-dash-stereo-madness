// AudioManager — Web Audio API with <audio> element fallback

let supported = true;
let audioContext = null;
let audioBuffer = null;
let sourceNode = null;
let fallbackAudio = null;
let initialized = false;

// Seams for testing — can be overridden in tests
export const _deps = {
  getAudioContext: () => globalThis.AudioContext || globalThis.webkitAudioContext,
  createAudio: (src) => new Audio(src),
  fetchAudio: (url) => fetch(url),
};

/**
 * Attempts to construct AudioContext and fetch/decode the audio file.
 * Falls back to <audio> element if Web Audio API is unavailable.
 */
export async function init() {
  if (initialized) return;
  initialized = true;

  let AudioContextClass;
  try {
    AudioContextClass = _deps.getAudioContext();
    if (!AudioContextClass) throw new Error('AudioContext not available');
    audioContext = new AudioContextClass();
  } catch {
    supported = false;
    fallbackAudio = _deps.createAudio('./stereo-madness.mp3');
    fallbackAudio.loop = false;
    console.warn('AudioManager: Web Audio API unavailable, using <audio> fallback');
    return;
  }

  // Web Audio path — try to fetch and decode the audio file
  try {
    const response = await _deps.fetchAudio('./stereo-madness.mp3');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const arrayBuffer = await response.arrayBuffer();
    audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
  } catch (err) {
    console.warn('AudioManager: failed to load audio file, game will run silently.', err);
    audioBuffer = null;
  }
}

/**
 * Returns false when the Web Audio API is unavailable.
 */
export function isSupported() {
  return supported;
}

/**
 * Starts playback.
 */
export function play() {
  if (!supported) {
    if (fallbackAudio) {
      const result = fallbackAudio.play();
      if (result && typeof result.catch === 'function') {
        result.catch(() => {});
      }
    }
    return;
  }

  if (!audioContext || !audioBuffer) return;

  // Create a new source node (they are single-use)
  sourceNode = audioContext.createBufferSource();
  sourceNode.buffer = audioBuffer;
  sourceNode.connect(audioContext.destination);
  sourceNode.start(0);
}

/**
 * Stops playback immediately.
 */
export function stop() {
  if (!supported) {
    if (fallbackAudio) {
      fallbackAudio.pause();
      fallbackAudio.currentTime = 0;
    }
    return;
  }

  if (sourceNode) {
    try {
      sourceNode.stop();
    } catch {
      // Already stopped — ignore
    }
    sourceNode.disconnect();
    sourceNode = null;
  }
}

/**
 * Resets to the beginning and starts playback.
 */
export function restart() {
  stop();
  play();
}

/**
 * Resets internal state (used for testing).
 * @internal
 */
export function _reset() {
  supported = true;
  audioContext = null;
  audioBuffer = null;
  sourceNode = null;
  fallbackAudio = null;
  initialized = false;
  // Restore default deps
  _deps.getAudioContext = () => globalThis.AudioContext || globalThis.webkitAudioContext;
  _deps.createAudio = (src) => new Audio(src);
  _deps.fetchAudio = (url) => fetch(url);
}
