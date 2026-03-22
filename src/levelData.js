/**
 * Stereo Madness level data
 *
 * Canvas: 800×480px  |  Ground top: y = 440  |  Cube size: 40×40px
 * Speed: 350 px/s    |  Total length: 52500px (~150s)
 *
 * Beat grid: Stereo Madness is ~130 BPM → beat every ~2.69s → 350 * 2.69 ≈ 942px per beat
 * Obstacles are placed on beat multiples for authentic feel.
 *
 * Level object shape:
 *   { type: 'spike' | 'block' | 'platform', x, y, width, height }
 */

export const LEVEL_LENGTH_PX = 52500

// Ground y-coordinate (top of ground surface)
const GROUND_Y = 440
// Standard cube size
const CUBE = 40
// One beat at 130 BPM ≈ 942px
const BEAT = 942

/**
 * Helper: spike sitting on the ground
 */
function spike(x) {
  return { type: 'spike', x, y: GROUND_Y - CUBE, width: CUBE, height: CUBE }
}

/**
 * Helper: block sitting on the ground
 */
function block(x, w = CUBE, h = CUBE) {
  return { type: 'block', x, y: GROUND_Y - h, width: w, height: h }
}

/**
 * Helper: elevated platform
 */
function platform(x, y, w = 120, h = 20) {
  return { type: 'platform', x, y, width: w, height: h }
}

/**
 * Helper: spike cluster — n spikes spaced 40px apart starting at x
 */
function spikeCluster(x, n) {
  return Array.from({ length: n }, (_, i) => spike(x + i * CUBE))
}

export const LEVEL_DATA = [
  // ── Section 1: Opening run (beats 1–8, ~0–7500px) ──────────────────────────
  // First obstacle appears after a short safe run
  spike(BEAT * 2),
  spike(BEAT * 2 + CUBE + 10),

  // Double spike cluster
  ...spikeCluster(BEAT * 3, 2),

  // Elevated platform with spike on top
  platform(BEAT * 4, GROUND_Y - CUBE * 3, 160, 20),
  { type: 'spike', x: BEAT * 4 + 60, y: GROUND_Y - CUBE * 3 - CUBE, width: CUBE, height: CUBE },

  // Ground spikes after platform
  spike(BEAT * 5),
  spike(BEAT * 5 + CUBE + 8),
  spike(BEAT * 5 + CUBE * 2 + 16),

  // ── Section 2: First build-up (beats 9–16, ~8500–15000px) ──────────────────
  // Block staircase
  block(BEAT * 9, CUBE, CUBE),
  block(BEAT * 9 + CUBE + 10, CUBE, CUBE * 2),

  // Spike after blocks
  spike(BEAT * 10),
  spike(BEAT * 10 + CUBE + 8),

  // Elevated platform section — double jump required
  platform(BEAT * 11, GROUND_Y - CUBE * 2 - 20, 200, 20),
  platform(BEAT * 11 + 280, GROUND_Y - CUBE * 4 - 20, 160, 20),
  spike(BEAT * 11 + 280 + 60),

  // Ground spikes
  ...spikeCluster(BEAT * 12, 3),

  // ── Section 3: Drop / first intense section (beats 17–24, ~16000–22500px) ──
  // Triple spike cluster
  ...spikeCluster(BEAT * 17, 3),

  // Block wall
  block(BEAT * 18, CUBE * 2, CUBE * 3),
  spike(BEAT * 18 + CUBE * 2 + 10),

  // Platform chain
  platform(BEAT * 19, GROUND_Y - CUBE * 3, 120, 20),
  platform(BEAT * 19 + 200, GROUND_Y - CUBE * 5, 120, 20),
  platform(BEAT * 19 + 400, GROUND_Y - CUBE * 3, 120, 20),

  // Spikes between platforms
  spike(BEAT * 19 + 140),
  spike(BEAT * 19 + 340),

  // ── Section 4: Mid-level (beats 25–36, ~23500–34000px) ─────────────────────
  // Alternating spikes and blocks
  spike(BEAT * 25),
  block(BEAT * 25 + CUBE + 20, CUBE, CUBE),
  spike(BEAT * 25 + CUBE * 2 + 30),
  block(BEAT * 25 + CUBE * 3 + 40, CUBE, CUBE),

  // Long elevated platform with spike obstacles on top
  platform(BEAT * 26, GROUND_Y - CUBE * 2 - 20, 400, 20),
  spike(BEAT * 26 + 80),
  spike(BEAT * 26 + 200),
  spike(BEAT * 26 + 320),

  // Ground spikes after platform
  ...spikeCluster(BEAT * 27, 2),

  // Double-jump section
  platform(BEAT * 28, GROUND_Y - CUBE * 3, 100, 20),
  platform(BEAT * 28 + 180, GROUND_Y - CUBE * 5, 100, 20),
  platform(BEAT * 28 + 360, GROUND_Y - CUBE * 3, 100, 20),
  spike(BEAT * 28 + 480),

  // Spike wall
  ...spikeCluster(BEAT * 30, 4),

  // ── Section 5: Second drop / climax (beats 37–48, ~34800–45200px) ──────────
  // Dense spike section
  ...spikeCluster(BEAT * 37, 2),
  spike(BEAT * 37 + CUBE * 3 + 10),
  ...spikeCluster(BEAT * 37 + CUBE * 5, 2),

  // Block maze
  block(BEAT * 38, CUBE, CUBE * 2),
  block(BEAT * 38 + CUBE + 10, CUBE, CUBE),
  spike(BEAT * 38 + CUBE * 2 + 20),

  // High platform chain
  platform(BEAT * 39, GROUND_Y - CUBE * 4, 120, 20),
  platform(BEAT * 39 + 200, GROUND_Y - CUBE * 6, 120, 20),
  platform(BEAT * 39 + 400, GROUND_Y - CUBE * 4, 120, 20),
  spike(BEAT * 39 + 140),
  spike(BEAT * 39 + 340),

  // Intense ground section
  ...spikeCluster(BEAT * 41, 3),
  block(BEAT * 41 + CUBE * 4 + 10, CUBE, CUBE * 2),
  spike(BEAT * 41 + CUBE * 5 + 20),

  // Platform with spikes
  platform(BEAT * 43, GROUND_Y - CUBE * 3, 200, 20),
  spike(BEAT * 43 + 60),
  spike(BEAT * 43 + 140),

  // Final spike clusters before outro
  ...spikeCluster(BEAT * 45, 3),
  spike(BEAT * 45 + CUBE * 4 + 10),
  spike(BEAT * 45 + CUBE * 5 + 20),

  // ── Section 6: Outro / cool-down (beats 49–55, ~46000–52000px) ─────────────
  spike(BEAT * 49),
  spike(BEAT * 49 + CUBE + 10),

  platform(BEAT * 50, GROUND_Y - CUBE * 2 - 20, 160, 20),
  spike(BEAT * 50 + 80),

  ...spikeCluster(BEAT * 51, 2),

  spike(BEAT * 52),
  block(BEAT * 52 + CUBE + 10, CUBE, CUBE),
  spike(BEAT * 52 + CUBE * 2 + 20),

  // Final obstacle before finish line
  ...spikeCluster(BEAT * 54, 2),
]
