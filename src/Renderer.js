/**
 * Renderer — imperative Canvas 2D drawing functions.
 * All functions are pure side-effects on the provided ctx.
 */

const CUBE_COLOR = '#00b4d8'
const CUBE_GRID_COLOR = '#0077a8'
const GROUND_COLOR = '#16213e'
const GROUND_BORDER_COLOR = '#0f3460'
const SPIKE_COLOR = '#ffd60a'
const BLOCK_COLOR = '#ffd60a'
const PLATFORM_COLOR = '#adb5bd'
const BG_COLOR_TOP = '#1a1a2e'
const BG_COLOR_BOTTOM = '#16213e'

/**
 * Draw a dark background gradient.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} canvasWidth
 * @param {number} canvasHeight
 */
export function drawBackground(ctx, canvasWidth, canvasHeight) {
  const gradient = ctx.createLinearGradient(0, 0, 0, canvasHeight)
  gradient.addColorStop(0, BG_COLOR_TOP)
  gradient.addColorStop(1, BG_COLOR_BOTTOM)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)
}

/**
 * Draw the ground bar.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} scrollX
 * @param {number} canvasWidth
 * @param {number} canvasHeight
 * @param {number} groundY  y-coordinate of the top of the ground
 */
export function drawGround(ctx, scrollX, canvasWidth, canvasHeight, groundY) {
  const groundHeight = canvasHeight - groundY
  ctx.fillStyle = GROUND_COLOR
  ctx.fillRect(0, groundY, canvasWidth, groundHeight)

  // Top border line
  ctx.fillStyle = GROUND_BORDER_COLOR
  ctx.fillRect(0, groundY, canvasWidth, 3)
}

/**
 * Draw the cube with rotation and inner grid pattern.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ x: number, y: number, width: number, height: number, rotation: number }} cubeState
 */
export function drawCube(ctx, cubeState) {
  const { x, y, width, height, rotation } = cubeState
  const cx = x + width / 2
  const cy = y + height / 2

  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate((rotation * Math.PI) / 180)

  const hw = width / 2
  const hh = height / 2

  // Main cube body
  ctx.fillStyle = CUBE_COLOR
  ctx.fillRect(-hw, -hh, width, height)

  // Inner 3x3 grid lines
  ctx.strokeStyle = CUBE_GRID_COLOR
  ctx.lineWidth = 1

  // Vertical grid lines (divide into 3 columns)
  for (let i = 1; i < 3; i++) {
    const gx = -hw + (width / 3) * i
    ctx.beginPath()
    ctx.moveTo(gx, -hh)
    ctx.lineTo(gx, hh)
    ctx.stroke()
  }

  // Horizontal grid lines (divide into 3 rows)
  for (let i = 1; i < 3; i++) {
    const gy = -hh + (height / 3) * i
    ctx.beginPath()
    ctx.moveTo(-hw, gy)
    ctx.lineTo(hw, gy)
    ctx.stroke()
  }

  // Outer border
  ctx.strokeStyle = CUBE_GRID_COLOR
  ctx.lineWidth = 2
  ctx.strokeRect(-hw, -hh, width, height)

  ctx.restore()
}

/**
 * Draw an obstacle (spike or block), offset by scrollX.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ type: string, x: number, y: number, width: number, height: number }} obstacle
 * @param {number} scrollX
 */
export function drawObstacle(ctx, obstacle, scrollX) {
  const screenX = obstacle.x - scrollX

  if (obstacle.type === 'spike') {
    // Draw a triangle spike
    ctx.fillStyle = SPIKE_COLOR
    ctx.beginPath()
    ctx.moveTo(screenX + obstacle.width / 2, obstacle.y)
    ctx.lineTo(screenX + obstacle.width, obstacle.y + obstacle.height)
    ctx.lineTo(screenX, obstacle.y + obstacle.height)
    ctx.closePath()
    ctx.fill()
  } else {
    // Draw a rectangular block
    ctx.fillStyle = BLOCK_COLOR
    ctx.fillRect(screenX, obstacle.y, obstacle.width, obstacle.height)
    ctx.strokeStyle = '#e6a800'
    ctx.lineWidth = 1
    ctx.strokeRect(screenX, obstacle.y, obstacle.width, obstacle.height)
  }
}

/**
 * Draw a platform, offset by scrollX.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ x: number, y: number, width: number, height: number }} platform
 * @param {number} scrollX
 */
export function drawPlatform(ctx, platform, scrollX) {
  const screenX = platform.x - scrollX
  ctx.fillStyle = PLATFORM_COLOR
  ctx.fillRect(screenX, platform.y, platform.width, platform.height)
  ctx.strokeStyle = '#6c757d'
  ctx.lineWidth = 1
  ctx.strokeRect(screenX, platform.y, platform.width, platform.height)
}

/**
 * Compose a full frame: background → ground → platforms → obstacles → cube.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{
 *   cubeState: object,
 *   levelData: Array,
 *   scrollX: number,
 *   canvasWidth: number,
 *   canvasHeight: number,
 *   groundY: number
 * }} params
 */
export function drawFrame(ctx, { cubeState, levelData, scrollX, canvasWidth, canvasHeight, groundY }) {
  drawBackground(ctx, canvasWidth, canvasHeight)
  drawGround(ctx, scrollX, canvasWidth, canvasHeight, groundY)

  for (const obj of levelData) {
    if (obj.type === 'platform') {
      drawPlatform(ctx, obj, scrollX)
    }
  }

  for (const obj of levelData) {
    if (obj.type === 'spike' || obj.type === 'block') {
      drawObstacle(ctx, obj, scrollX)
    }
  }

  drawCube(ctx, cubeState)
}
