import { LEVEL_LENGTH_PX } from './levelData.js'

/**
 * Returns a hitbox rect that is 80% of the cube's visual size, centered on the cube.
 * @param {{ x: number, y: number, width: number, height: number }} cubeRect
 * @returns {{ x: number, y: number, width: number, height: number }}
 */
export function getHitbox(cubeRect) {
  const w = cubeRect.width * 0.8
  const h = cubeRect.height * 0.8
  const cx = cubeRect.x + cubeRect.width / 2
  const cy = cubeRect.y + cubeRect.height / 2
  return {
    x: cx - w / 2,
    y: cy - h / 2,
    width: w,
    height: h,
  }
}

/**
 * Returns true when two axis-aligned rectangles overlap.
 * @param {{ x: number, y: number, width: number, height: number }} rectA
 * @param {{ x: number, y: number, width: number, height: number }} rectB
 * @returns {boolean}
 */
export function checkAABB(rectA, rectB) {
  return (
    rectA.x < rectB.x + rectB.width &&
    rectA.x + rectA.width > rectB.x &&
    rectA.y < rectB.y + rectB.height &&
    rectA.y + rectA.height > rectB.y
  )
}

/**
 * Snaps a rotation angle to the nearest multiple of 90 degrees.
 * @param {number} rotation
 * @returns {number}
 */
function snapRotation(rotation) {
  return Math.round(rotation / 90) * 90
}

/**
 * Updates physics for one frame.
 *
 * @param {{
 *   x: number, y: number, vy: number, rotation: number,
 *   onGround: boolean, width: number, height: number, scrollX: number
 * }} cubeState
 * @param {Array<{ type: string, x: number, y: number, width: number, height: number }>} levelData
 * @param {number} deltaTime  seconds
 * @param {boolean} jumpRequested
 * @param {number} groundY  y-coordinate of the ground surface (top of ground)
 * @returns {{ cubeState: object, event: null | 'death' | 'win' }}
 */
export function updatePhysics(cubeState, levelData, deltaTime, spaceHeld, groundY) {
  let { x, y, vy, rotation, onGround, width, height, scrollX } = cubeState

  // ── Horizontal scroll ──────────────────────────────────────────────────────
  scrollX += 520 * deltaTime

  // ── Win detection ──────────────────────────────────────────────────────────
  if (scrollX >= LEVEL_LENGTH_PX) {
    return {
      cubeState: { x, y, vy, rotation, onGround, width, height, scrollX },
      event: 'win',
    }
  }

  // ── Flight: hold space = lift, release = gravity ───────────────────────────
  const LIFT = -900
  const GRAVITY = 1400
  const MAX_FLY_Y = 40 // don't go above this y

  if (spaceHeld) {
    vy += LIFT * deltaTime
    onGround = false
  } else {
    vy += GRAVITY * deltaTime
  }

  // Clamp upward speed
  if (vy < -600) vy = -600

  // ── Vertical position update ───────────────────────────────────────────────
  const prevY = y
  y += vy * deltaTime

  // Ceiling clamp
  if (y < MAX_FLY_Y) {
    y = MAX_FLY_Y
    vy = 0
  }

  // ── Ground clamping ────────────────────────────────────────────────────────
  if (y + height >= groundY) {
    y = groundY - height
    vy = 0
    onGround = true
  } else {
    onGround = false
  }

  // ── Collision detection ────────────────────────────────────────────────────
  // Cube x is a fixed screen position; obstacles are in world space.
  // Translate each obstacle to screen space using scrollX before AABB check.
  const cubeRect = { x, y, width, height }
  const hitbox = getHitbox(cubeRect)

  // Previous bottom edge (used for platform top-landing detection)
  const prevBottom = prevY + height

  for (const obj of levelData) {
    // Convert obstacle world position to screen position
    const screenObj = { ...obj, x: obj.x - scrollX }
    if (!checkAABB(hitbox, screenObj)) continue

    if (obj.type === 'spike') {
      // Spike → always death
      return {
        cubeState: { x, y, vy, rotation, onGround, width, height, scrollX },
        event: 'death',
      }
    }

    if (obj.type === 'block' || obj.type === 'platform') {
      // Land on top → survive, side/bottom → death
      const wasAbove = prevBottom <= screenObj.y

      if (wasAbove) {
        y = screenObj.y - height
        vy = 0
        if (!onGround) {
          rotation = snapRotation(rotation)
        }
        onGround = true
      } else {
        return {
          cubeState: { x, y, vy, rotation, onGround, width, height, scrollX },
          event: 'death',
        }
      }
    }
  }

  return {
    cubeState: { x, y, vy, rotation, onGround, width, height, scrollX },
    event: null,
  }
}
