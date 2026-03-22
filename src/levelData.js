/**
 * Level data — faster, scarier, more obstacles
 *
 * Canvas: 800×480px  |  Ground top: y = 440  |  Cube size: 40×40px
 * Speed: 520 px/s
 */

export const LEVEL_LENGTH_PX = 52500

const GROUND_Y = 440
const CUBE = 40
const BEAT = 942

function spike(x) {
  return { type: 'spike', x: x + 10, y: GROUND_Y - CUBE * 1.5, width: CUBE * 0.5, height: CUBE * 1.5 }
}

// Tall spike — extra scary, 2x height
function tallSpike(x) {
  return { type: 'spike', x: x + 8, y: GROUND_Y - CUBE * 2.5, width: CUBE * 0.6, height: CUBE * 2.5 }
}

function block(x, w = CUBE, h = CUBE) {
  return { type: 'block', x, y: GROUND_Y - h, width: w, height: h }
}

function platform(x, y, w = 120, h = 20) {
  return { type: 'platform', x, y, width: w, height: h }
}

function spikeCluster(x, n) {
  return Array.from({ length: n }, (_, i) => spike(x + i * CUBE))
}

function tallSpikeCluster(x, n) {
  return Array.from({ length: n }, (_, i) => tallSpike(x + i * CUBE))
}

export const LEVEL_DATA = [
  // ── Section 1: Opening (beats 1–4) ─────────────────────────────────────────
  spike(BEAT * 1 + 200),
  spike(BEAT * 1 + 300),
  ...spikeCluster(BEAT * 2, 3),
  block(BEAT * 2 + CUBE * 4 + 20, CUBE, CUBE),
  spike(BEAT * 2 + CUBE * 5 + 30),

  platform(BEAT * 3, GROUND_Y - CUBE * 3, 160, 20),
  { type: 'spike', x: BEAT * 3 + 70, y: GROUND_Y - CUBE * 3 - CUBE * 1.5, width: CUBE * 0.5, height: CUBE * 1.5 },
  spike(BEAT * 3 + 200),
  spike(BEAT * 3 + 260),

  ...spikeCluster(BEAT * 4, 4),

  // ── Section 2: Build-up (beats 5–8) ────────────────────────────────────────
  block(BEAT * 5, CUBE, CUBE),
  block(BEAT * 5 + CUBE + 8, CUBE, CUBE * 2),
  spike(BEAT * 5 + CUBE * 2 + 16),
  spike(BEAT * 5 + CUBE * 3 + 24),

  ...tallSpikeCluster(BEAT * 6, 2),
  spike(BEAT * 6 + CUBE * 3),
  spike(BEAT * 6 + CUBE * 4),

  platform(BEAT * 7, GROUND_Y - CUBE * 2 - 20, 200, 20),
  platform(BEAT * 7 + 280, GROUND_Y - CUBE * 4 - 20, 160, 20),
  spike(BEAT * 7 + 280 + 60),
  spike(BEAT * 7 + 280 + 110),

  ...spikeCluster(BEAT * 8, 4),
  tallSpike(BEAT * 8 + CUBE * 5),

  // ── Section 3: First drop (beats 9–12) ─────────────────────────────────────
  ...tallSpikeCluster(BEAT * 9, 3),
  spike(BEAT * 9 + CUBE * 4 + 10),
  block(BEAT * 9 + CUBE * 5 + 20, CUBE, CUBE * 2),

  spike(BEAT * 10),
  spike(BEAT * 10 + CUBE + 8),
  block(BEAT * 10 + CUBE * 2 + 16, CUBE, CUBE),
  spike(BEAT * 10 + CUBE * 3 + 24),
  spike(BEAT * 10 + CUBE * 4 + 32),

  platform(BEAT * 11, GROUND_Y - CUBE * 3, 120, 20),
  platform(BEAT * 11 + 200, GROUND_Y - CUBE * 5, 120, 20),
  platform(BEAT * 11 + 400, GROUND_Y - CUBE * 3, 120, 20),
  spike(BEAT * 11 + 140),
  spike(BEAT * 11 + 340),
  tallSpike(BEAT * 11 + 530),

  ...spikeCluster(BEAT * 12, 5),

  // ── Section 4: Chaos (beats 13–16) ─────────────────────────────────────────
  spike(BEAT * 13),
  block(BEAT * 13 + CUBE + 10, CUBE, CUBE),
  spike(BEAT * 13 + CUBE * 2 + 20),
  block(BEAT * 13 + CUBE * 3 + 30, CUBE, CUBE * 2),
  spike(BEAT * 13 + CUBE * 4 + 40),
  spike(BEAT * 13 + CUBE * 5 + 50),

  ...tallSpikeCluster(BEAT * 14, 4),
  block(BEAT * 14 + CUBE * 5 + 10, CUBE, CUBE * 3),

  platform(BEAT * 15, GROUND_Y - CUBE * 2 - 20, 400, 20),
  spike(BEAT * 15 + 60),
  spike(BEAT * 15 + 140),
  tallSpike(BEAT * 15 + 220),
  spike(BEAT * 15 + 320),

  ...spikeCluster(BEAT * 16, 5),
  tallSpike(BEAT * 16 + CUBE * 6),

  // ── Section 5: Mid-level madness (beats 17–24) ─────────────────────────────
  ...tallSpikeCluster(BEAT * 17, 3),
  spike(BEAT * 17 + CUBE * 4 + 10),
  ...spikeCluster(BEAT * 17 + CUBE * 6, 2),

  block(BEAT * 18, CUBE * 2, CUBE * 3),
  spike(BEAT * 18 + CUBE * 2 + 10),
  spike(BEAT * 18 + CUBE * 3 + 20),
  tallSpike(BEAT * 18 + CUBE * 4 + 30),

  platform(BEAT * 19, GROUND_Y - CUBE * 3, 120, 20),
  platform(BEAT * 19 + 200, GROUND_Y - CUBE * 5, 120, 20),
  platform(BEAT * 19 + 400, GROUND_Y - CUBE * 3, 120, 20),
  spike(BEAT * 19 + 140),
  tallSpike(BEAT * 19 + 340),
  spike(BEAT * 19 + 530),

  ...spikeCluster(BEAT * 20, 6),

  spike(BEAT * 21),
  block(BEAT * 21 + CUBE + 10, CUBE, CUBE * 2),
  spike(BEAT * 21 + CUBE * 2 + 20),
  spike(BEAT * 21 + CUBE * 3 + 30),
  block(BEAT * 21 + CUBE * 4 + 40, CUBE, CUBE),
  spike(BEAT * 21 + CUBE * 5 + 50),

  ...tallSpikeCluster(BEAT * 22, 5),

  platform(BEAT * 23, GROUND_Y - CUBE * 4, 100, 20),
  platform(BEAT * 23 + 180, GROUND_Y - CUBE * 6, 100, 20),
  platform(BEAT * 23 + 360, GROUND_Y - CUBE * 4, 100, 20),
  spike(BEAT * 23 + 120),
  tallSpike(BEAT * 23 + 290),
  spike(BEAT * 23 + 470),

  ...spikeCluster(BEAT * 24, 6),
  tallSpike(BEAT * 24 + CUBE * 7),

  // ── Section 6: Climax (beats 25–36) ────────────────────────────────────────
  spike(BEAT * 25),
  block(BEAT * 25 + CUBE + 10, CUBE, CUBE),
  spike(BEAT * 25 + CUBE * 2 + 20),
  block(BEAT * 25 + CUBE * 3 + 30, CUBE, CUBE),
  spike(BEAT * 25 + CUBE * 4 + 40),
  tallSpike(BEAT * 25 + CUBE * 5 + 50),

  platform(BEAT * 26, GROUND_Y - CUBE * 2 - 20, 400, 20),
  spike(BEAT * 26 + 60),
  tallSpike(BEAT * 26 + 160),
  spike(BEAT * 26 + 260),
  tallSpike(BEAT * 26 + 360),

  ...spikeCluster(BEAT * 27, 3),
  tallSpike(BEAT * 27 + CUBE * 4),
  spike(BEAT * 27 + CUBE * 5 + 10),

  platform(BEAT * 28, GROUND_Y - CUBE * 3, 100, 20),
  platform(BEAT * 28 + 180, GROUND_Y - CUBE * 5, 100, 20),
  platform(BEAT * 28 + 360, GROUND_Y - CUBE * 3, 100, 20),
  spike(BEAT * 28 + 480),
  tallSpike(BEAT * 28 + 560),

  ...tallSpikeCluster(BEAT * 29, 4),
  spike(BEAT * 29 + CUBE * 5 + 10),
  spike(BEAT * 29 + CUBE * 6 + 20),

  ...spikeCluster(BEAT * 30, 6),
  block(BEAT * 30 + CUBE * 7 + 10, CUBE, CUBE * 2),

  ...tallSpikeCluster(BEAT * 31, 3),
  spike(BEAT * 31 + CUBE * 4 + 10),
  block(BEAT * 31 + CUBE * 5 + 20, CUBE, CUBE),
  spike(BEAT * 31 + CUBE * 6 + 30),

  platform(BEAT * 32, GROUND_Y - CUBE * 3, 200, 20),
  spike(BEAT * 32 + 50),
  tallSpike(BEAT * 32 + 130),
  spike(BEAT * 32 + 210),

  ...spikeCluster(BEAT * 33, 7),

  spike(BEAT * 34),
  block(BEAT * 34 + CUBE + 10, CUBE, CUBE * 3),
  spike(BEAT * 34 + CUBE * 2 + 20),
  tallSpike(BEAT * 34 + CUBE * 3 + 30),
  spike(BEAT * 34 + CUBE * 4 + 40),

  ...tallSpikeCluster(BEAT * 35, 5),
  spike(BEAT * 35 + CUBE * 6 + 10),

  ...spikeCluster(BEAT * 36, 8),

  // ── Section 7: Final hell (beats 37–48) ────────────────────────────────────
  ...tallSpikeCluster(BEAT * 37, 4),
  spike(BEAT * 37 + CUBE * 5 + 10),
  ...spikeCluster(BEAT * 37 + CUBE * 7, 3),

  block(BEAT * 38, CUBE, CUBE * 2),
  block(BEAT * 38 + CUBE + 10, CUBE, CUBE),
  spike(BEAT * 38 + CUBE * 2 + 20),
  tallSpike(BEAT * 38 + CUBE * 3 + 30),
  spike(BEAT * 38 + CUBE * 4 + 40),

  platform(BEAT * 39, GROUND_Y - CUBE * 4, 120, 20),
  platform(BEAT * 39 + 200, GROUND_Y - CUBE * 6, 120, 20),
  platform(BEAT * 39 + 400, GROUND_Y - CUBE * 4, 120, 20),
  spike(BEAT * 39 + 140),
  tallSpike(BEAT * 39 + 340),
  spike(BEAT * 39 + 530),

  ...spikeCluster(BEAT * 40, 8),
  tallSpike(BEAT * 40 + CUBE * 9),

  ...tallSpikeCluster(BEAT * 41, 4),
  block(BEAT * 41 + CUBE * 5 + 10, CUBE, CUBE * 2),
  spike(BEAT * 41 + CUBE * 6 + 20),
  spike(BEAT * 41 + CUBE * 7 + 30),

  platform(BEAT * 42, GROUND_Y - CUBE * 3, 200, 20),
  spike(BEAT * 42 + 50),
  tallSpike(BEAT * 42 + 130),
  spike(BEAT * 42 + 210),

  ...spikeCluster(BEAT * 43, 9),

  spike(BEAT * 44),
  block(BEAT * 44 + CUBE + 10, CUBE, CUBE * 3),
  spike(BEAT * 44 + CUBE * 2 + 20),
  tallSpike(BEAT * 44 + CUBE * 3 + 30),
  spike(BEAT * 44 + CUBE * 4 + 40),
  spike(BEAT * 44 + CUBE * 5 + 50),

  ...tallSpikeCluster(BEAT * 45, 6),
  spike(BEAT * 45 + CUBE * 7 + 10),
  spike(BEAT * 45 + CUBE * 8 + 20),

  ...spikeCluster(BEAT * 46, 10),

  platform(BEAT * 47, GROUND_Y - CUBE * 4, 100, 20),
  platform(BEAT * 47 + 180, GROUND_Y - CUBE * 6, 100, 20),
  platform(BEAT * 47 + 360, GROUND_Y - CUBE * 4, 100, 20),
  tallSpike(BEAT * 47 + 120),
  spike(BEAT * 47 + 290),
  tallSpike(BEAT * 47 + 470),

  ...tallSpikeCluster(BEAT * 48, 5),

  // ── Section 8: Outro (beats 49–55) ─────────────────────────────────────────
  spike(BEAT * 49),
  spike(BEAT * 49 + CUBE + 10),
  tallSpike(BEAT * 49 + CUBE * 2 + 20),

  platform(BEAT * 50, GROUND_Y - CUBE * 2 - 20, 160, 20),
  spike(BEAT * 50 + 80),
  tallSpike(BEAT * 50 + 160),

  ...spikeCluster(BEAT * 51, 4),
  tallSpike(BEAT * 51 + CUBE * 5),

  spike(BEAT * 52),
  block(BEAT * 52 + CUBE + 10, CUBE, CUBE),
  spike(BEAT * 52 + CUBE * 2 + 20),
  tallSpike(BEAT * 52 + CUBE * 3 + 30),

  ...tallSpikeCluster(BEAT * 54, 4),
  spike(BEAT * 54 + CUBE * 5 + 10),
]
