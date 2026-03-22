// Feature: geometry-dash-stereo-madness
import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import { getHitbox, checkAABB, updatePhysics } from '../PhysicsEngine.js'
import { LEVEL_LENGTH_PX } from '../levelData.js'

// ── Helpers ──────────────────────────────────────────────────────────────────

const GROUND_Y = 400

/** A grounded cube state — y is the top of the cube, sitting on the ground */
function groundedCube(overrides = {}) {
  return {
    x: 100, y: GROUND_Y - 40, vy: 0, rotation: 0,
    onGround: true, width: 40, height: 40, scrollX: 0,
    ...overrides,
  }
}

/** An airborne cube state */
function airborneCube(overrides = {}) {
  return {
    x: 100, y: 200, vy: -100, rotation: 0,
    onGround: false, width: 40, height: 40, scrollX: 0,
    ...overrides,
  }
}

// fast-check float generator that uses 32-bit safe bounds
function fc32(min, max) {
  return fc.float({ min: Math.fround(min), max: Math.fround(max), noNaN: true })
}

// ── Unit tests ────────────────────────────────────────────────────────────────

describe('getHitbox', () => {
  it('returns 80% dimensions centered on the cube', () => {
    const hb = getHitbox({ x: 0, y: 0, width: 40, height: 40 })
    expect(hb.width).toBeCloseTo(32)
    expect(hb.height).toBeCloseTo(32)
    expect(hb.x).toBeCloseTo(4)
    expect(hb.y).toBeCloseTo(4)
  })

  it('is centered when cube is offset', () => {
    const hb = getHitbox({ x: 10, y: 20, width: 100, height: 50 })
    expect(hb.width).toBeCloseTo(80)
    expect(hb.height).toBeCloseTo(40)
    // center of cube: (60, 45); hitbox top-left: (60-40, 45-20) = (20, 25)
    expect(hb.x).toBeCloseTo(20)
    expect(hb.y).toBeCloseTo(25)
  })
})

describe('checkAABB', () => {
  it('returns true for overlapping rects', () => {
    expect(checkAABB(
      { x: 0, y: 0, width: 10, height: 10 },
      { x: 5, y: 5, width: 10, height: 10 }
    )).toBe(true)
  })

  it('returns false for non-overlapping rects (side by side)', () => {
    expect(checkAABB(
      { x: 0, y: 0, width: 10, height: 10 },
      { x: 10, y: 0, width: 10, height: 10 }
    )).toBe(false)
  })

  it('returns false for non-overlapping rects (above/below)', () => {
    expect(checkAABB(
      { x: 0, y: 0, width: 10, height: 10 },
      { x: 0, y: 10, width: 10, height: 10 }
    )).toBe(false)
  })

  it('returns true for fully contained rect', () => {
    expect(checkAABB(
      { x: 2, y: 2, width: 4, height: 4 },
      { x: 0, y: 0, width: 10, height: 10 }
    )).toBe(true)
  })
})

describe('updatePhysics — unit tests', () => {
  it('returns win event when scrollX reaches LEVEL_LENGTH_PX', () => {
    const cube = groundedCube({ scrollX: LEVEL_LENGTH_PX - 1 })
    const { event } = updatePhysics(cube, [], 1, false, GROUND_Y)
    expect(event).toBe('win')
  })

  it('applies jump velocity when on ground (vy = -600, gravity skipped on jump frame)', () => {
    const dt = 0.016
    const cube = groundedCube()
    const { cubeState } = updatePhysics(cube, [], dt, true, GROUND_Y)
    // Jump sets vy = -600; gravity is not applied on the same frame as a jump
    expect(cubeState.vy).toBe(-600)
  })

  it('ignores jump when airborne', () => {
    const cube = airborneCube({ vy: -300 })
    const { cubeState } = updatePhysics(cube, [], 0.016, true, GROUND_Y)
    // vy should have gravity applied, not reset to -600
    expect(cubeState.vy).not.toBe(-600)
    expect(cubeState.vy).toBeCloseTo(-300 + 1400 * 0.016, 5)
  })

  it('clamps y to groundY - height and resets vy when cube falls to ground', () => {
    // cube bottom (y + height) reaches groundY → y clamped to groundY - height
    const cube = airborneCube({ y: GROUND_Y - 41, vy: 500 })
    const { cubeState } = updatePhysics(cube, [], 0.1, false, GROUND_Y)
    expect(cubeState.y).toBe(GROUND_Y - 40)
    expect(cubeState.vy).toBe(0)
    expect(cubeState.onGround).toBe(true)
  })

  it('returns death event on spike collision', () => {
    const spike = { type: 'spike', x: 90, y: 190, width: 40, height: 40 }
    const cube = airborneCube({ x: 100, y: 200 })
    const { event } = updatePhysics(cube, [spike], 0.016, false, GROUND_Y)
    expect(event).toBe('death')
  })

  it('returns death event on block collision', () => {
    const block = { type: 'block', x: 90, y: 190, width: 40, height: 40 }
    const cube = airborneCube({ x: 100, y: 200 })
    const { event } = updatePhysics(cube, [block], 0.016, false, GROUND_Y)
    expect(event).toBe('death')
  })

  it('lands on platform top when approaching from above', () => {
    // Platform at y=200. Cube bottom must be <= 200 before update (was above).
    // Use large dt so cube moves enough to overlap platform.
    const platform = { type: 'platform', x: 90, y: 200, width: 120, height: 20 }
    // cubeY=155, height=40 → prevBottom=195 <= 200 (was above)
    // With vy=200, dt=0.1: newY = 155 + 200*0.1 = 175, newBottom = 215 → overlaps platform
    const cube = airborneCube({ x: 100, y: 155, vy: 200, width: 40, height: 40 })
    const { cubeState, event } = updatePhysics(cube, [platform], 0.1, false, GROUND_Y)
    expect(event).toBeNull()
    expect(cubeState.vy).toBe(0)
    expect(cubeState.onGround).toBe(true)
  })
})

// ── Property-Based Tests ──────────────────────────────────────────────────────

// Property 9: getHitbox returns (0.8w, 0.8h) centered rect for any cube dimensions
// Feature: geometry-dash-stereo-madness, Property 9: Hitbox is 80% of visual size
describe('P9 — hitbox is 80% of visual size', () => {
  it('getHitbox returns 0.8w × 0.8h centered rect for any dimensions', () => {
    // Validates: Requirements 5.5
    fc.assert(
      fc.property(
        fc32(1, 500),
        fc32(1, 500),
        fc32(-1000, 1000),
        fc32(-1000, 1000),
        (w, h, cx, cy) => {
          const cubeRect = { x: cx - w / 2, y: cy - h / 2, width: w, height: h }
          const hb = getHitbox(cubeRect)
          // Dimensions
          expect(hb.width).toBeCloseTo(0.8 * w, 4)
          expect(hb.height).toBeCloseTo(0.8 * h, 4)
          // Centered on cube visual center
          const hbCx = hb.x + hb.width / 2
          const hbCy = hb.y + hb.height / 2
          expect(hbCx).toBeCloseTo(cx, 4)
          expect(hbCy).toBeCloseTo(cy, 4)
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Property 1: scrollX increases by exactly 350 * dt for any dt during active gameplay
// Feature: geometry-dash-stereo-madness, Property 1: Cube horizontal speed invariant
describe('P1 — cube horizontal speed invariant', () => {
  it('scrollX increases by exactly 350 * dt regardless of input', () => {
    // Validates: Requirements 2.1, 2.2, 2.3
    fc.assert(
      fc.property(
        fc32(0.001, 0.1),
        fc.boolean(),
        (dt, jumpRequested) => {
          const cube = groundedCube({ scrollX: 1000 })
          const { cubeState } = updatePhysics(cube, [], dt, jumpRequested, GROUND_Y)
          expect(cubeState.scrollX).toBeCloseTo(1000 + 350 * dt, 4)
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Property 2: jump on ground sets vy to -600; jump while airborne leaves vy unchanged
// Feature: geometry-dash-stereo-madness, Property 2: Jump input handling
describe('P2 — jump input handling', () => {
  it('jump on ground sets vy to -600 (gravity skipped on jump frame)', () => {
    // Validates: Requirements 3.1, 3.2
    // Jump sets vy = -600; gravity is not applied on the same frame as a jump
    fc.assert(
      fc.property(
        fc32(0.001, 0.05),
        fc32(-200, 200),
        (dt, initialVy) => {
          const cube = groundedCube({ vy: initialVy })
          const { cubeState } = updatePhysics(cube, [], dt, true, GROUND_Y)
          expect(cubeState.vy).toBe(-600)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('jump while airborne leaves vy unchanged (only gravity applied)', () => {
    // Validates: Requirements 3.1, 3.2
    fc.assert(
      fc.property(
        fc32(0.001, 0.05),
        fc32(-600, 600),
        (dt, initialVy) => {
          const cube = airborneCube({ vy: initialVy, y: 100 })
          const { cubeState } = updatePhysics(cube, [], dt, true, GROUND_Y)
          // vy should be initialVy + gravity, not -600
          expect(cubeState.vy).toBeCloseTo(initialVy + 1400 * dt, 4)
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Property 3: vy increases by exactly 1400 * dt for any airborne state and positive dt
// Feature: geometry-dash-stereo-madness, Property 3: Gravity acceleration
describe('P3 — gravity acceleration', () => {
  it('vy increases by 1400 * dt for any airborne state', () => {
    // Validates: Requirements 3.3
    fc.assert(
      fc.property(
        fc32(0.001, 0.05),
        fc32(-600, 0),
        (dt, initialVy) => {
          // Keep cube well above ground so it doesn't land
          const cube = airborneCube({ vy: initialVy, y: 50 })
          const { cubeState } = updatePhysics(cube, [], dt, false, GROUND_Y)
          expect(cubeState.vy).toBeCloseTo(initialVy + 1400 * dt, 4)
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Property 4: when updated y >= groundY, y is clamped, vy set to 0, onGround set to true
// Feature: geometry-dash-stereo-madness, Property 4: Ground landing resets velocity
describe('P4 — ground landing resets velocity', () => {
  it('clamps y to groundY - height, sets vy=0 and onGround=true when cube reaches ground', () => {
    // Validates: Requirements 3.4
    fc.assert(
      fc.property(
        fc32(0.001, 0.1),
        fc32(100, 600),
        (dt, initialVy) => {
          // Place cube so its bottom (y + 40) will reach groundY after one step
          const startY = GROUND_Y - 40 - initialVy * dt
          const cube = airborneCube({ y: startY, vy: initialVy })
          const { cubeState } = updatePhysics(cube, [], dt, false, GROUND_Y)
          expect(cubeState.y).toBe(GROUND_Y - 40)
          expect(cubeState.vy).toBe(0)
          expect(cubeState.onGround).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Property 5: rotation increases by 360 * dt while airborne; snaps to nearest 90° on landing
// Feature: geometry-dash-stereo-madness, Property 5: Airborne rotation rate and landing snap
describe('P5 — airborne rotation rate and landing snap', () => {
  it('rotation increases by 360 * dt while airborne', () => {
    // Validates: Requirements 3.5
    fc.assert(
      fc.property(
        fc32(0.001, 0.05),
        fc32(0, 360),
        (dt, initialRotation) => {
          const cube = airborneCube({ rotation: initialRotation, y: 50 })
          const { cubeState } = updatePhysics(cube, [], dt, false, GROUND_Y)
          expect(cubeState.rotation).toBeCloseTo(initialRotation + 360 * dt, 4)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('rotation snaps to nearest 90° on landing', () => {
    // Validates: Requirements 3.5
    fc.assert(
      fc.property(
        fc32(0, 360),
        (initialRotation) => {
          // Force landing: cube bottom just above groundY with downward velocity
          // cube height = 40, so place y = GROUND_Y - 41 (bottom = GROUND_Y - 1)
          const cube = airborneCube({ rotation: initialRotation, y: GROUND_Y - 41, vy: 500 })
          const { cubeState } = updatePhysics(cube, [], 0.016, false, GROUND_Y)
          expect(cubeState.onGround).toBe(true)
          // rotation should be a multiple of 90
          const snapped = cubeState.rotation
          expect(snapped % 90).toBeCloseTo(0, 4)
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Property 6: overlapping cube hitbox and obstacle bounding box returns 'death' event
// Feature: geometry-dash-stereo-madness, Property 6: Obstacle collision triggers death
describe('P6 — obstacle collision triggers death', () => {
  it('overlapping cube and spike returns death event', () => {
    // Validates: Requirements 5.1, 5.5
    fc.assert(
      fc.property(
        fc.integer({ min: 50, max: 200 }),
        fc.integer({ min: 50, max: 200 }),
        (cubeX, cubeY) => {
          // Place obstacle at same position to guarantee overlap
          const obstacle = { type: 'spike', x: cubeX, y: cubeY, width: 40, height: 40 }
          const cube = airborneCube({ x: cubeX, y: cubeY })
          const { event } = updatePhysics(cube, [obstacle], 0.016, false, GROUND_Y)
          expect(event).toBe('death')
        }
      ),
      { numRuns: 100 }
    )
  })

  it('overlapping cube and block returns death event', () => {
    // Validates: Requirements 5.1, 5.5
    fc.assert(
      fc.property(
        fc.integer({ min: 50, max: 200 }),
        fc.integer({ min: 50, max: 200 }),
        (cubeX, cubeY) => {
          const obstacle = { type: 'block', x: cubeX, y: cubeY, width: 40, height: 40 }
          const cube = airborneCube({ x: cubeX, y: cubeY })
          const { event } = updatePhysics(cube, [obstacle], 0.016, false, GROUND_Y)
          expect(event).toBe('death')
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Property 7: cube approaching platform from above lands on top and vy set to zero
// Feature: geometry-dash-stereo-madness, Property 7: Platform top landing
describe('P7 — platform top landing', () => {
  it('cube approaching platform from above lands on top with vy=0', () => {
    // Validates: Requirements 5.2
    // Constrain inputs so cube overlaps platform after update without tunneling through it.
    // With dt=0.1: newVy = downwardVy + 140, newY = cubeY + newVy*0.1
    // hitbox bottom = newY + 36 > platformY (overlap from above)
    // hitbox top = newY + 4 < platformY + 20 (doesn't skip past platform bottom)
    // → downwardVy in [60, 200] satisfies both constraints for platformY in [150, 250]
    fc.assert(
      fc.property(
        fc.integer({ min: 150, max: 250 }),
        fc.integer({ min: 60, max: 200 }),
        (platformY, downwardVy) => {
          const cubeHeight = 40
          const cubeY = platformY - cubeHeight - 1 // prevBottom = platformY - 1 (was above)
          const platform = { type: 'platform', x: 90, y: platformY, width: 120, height: 20 }
          const cube = airborneCube({ x: 100, y: cubeY, vy: downwardVy, height: cubeHeight })
          const { cubeState, event } = updatePhysics(cube, [platform], 0.1, false, GROUND_Y)
          expect(event).toBeNull()
          expect(cubeState.vy).toBe(0)
          expect(cubeState.onGround).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Property 8: cube hitbox overlapping platform side or bottom returns 'death' event
// Feature: geometry-dash-stereo-madness, Property 8: Platform side/bottom collision triggers death
describe('P8 — platform side/bottom collision triggers death', () => {
  it('cube overlapping platform from the side returns death', () => {
    // Validates: Requirements 5.3
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 10 }),
        (offset) => {
          // Platform at y=200, cube bottom well below platform top (was NOT above)
          const platform = { type: 'platform', x: 100, y: 200, width: 120, height: 20 }
          // Cube positioned so its bottom is clearly below platform top (side collision)
          // prevBottom = cubeY + 40 > 200 means cube was NOT above platform
          const cubeY = 180 + offset // bottom = 220 + offset > 200 → was not above
          const cube = { x: 110, y: cubeY, vy: 0, rotation: 0, onGround: false, width: 40, height: 40, scrollX: 0 }
          const { event } = updatePhysics(cube, [platform], 0.001, false, GROUND_Y)
          expect(event).toBe('death')
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Property 14: any combination of simultaneous inputs applies vy = -600 at most once
// Feature: geometry-dash-stereo-madness, Property 14: Multiple simultaneous inputs treated as one jump
describe('P14 — multiple simultaneous inputs treated as one jump', () => {
  it('jumpRequested=true on grounded cube sets vy to exactly -600 (not multiple times)', () => {
    // Validates: Requirements 11.4
    // The physics engine receives a single boolean jumpRequested flag (already collapsed).
    // vy should be set to exactly -600 (gravity skipped on jump frame)
    fc.assert(
      fc.property(
        fc32(0.001, 0.05),
        (dt) => {
          const cube = groundedCube()
          const { cubeState } = updatePhysics(cube, [], dt, true, GROUND_Y)
          // vy must be exactly -600 (jump once, no gravity on jump frame)
          expect(cubeState.vy).toBe(-600)
        }
      ),
      { numRuns: 100 }
    )
  })
})
