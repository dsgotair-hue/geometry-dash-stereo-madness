/**
 * Renderer — imperative Canvas 2D drawing functions.
 * All functions are pure side-effects on the provided ctx.
 */

const CUBE_COLOR = '#39ff14'
const CUBE_GRID_COLOR = '#1a8a00'
const GROUND_COLOR = '#0a0005'
const SPIKE_COLOR = '#ffffff'
const SPIKE_SHADOW_COLOR = '#aa0000'
const SPIKE_GLOW = '#ff2200'
const BLOCK_COLOR = '#cc0000'
const BLOCK_BORDER = '#ff4400'
const PLATFORM_COLOR = '#3a003a'
const PLATFORM_BORDER = '#880088'
const BG_COLOR_TOP = '#0d0005'
const BG_COLOR_BOTTOM = '#1a000a'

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

  // Eerie red vignette around edges
  const vignette = ctx.createRadialGradient(
    canvasWidth / 2, canvasHeight / 2, canvasHeight * 0.2,
    canvasWidth / 2, canvasHeight / 2, canvasHeight * 0.9
  )
  vignette.addColorStop(0, 'rgba(0,0,0,0)')
  vignette.addColorStop(1, 'rgba(120,0,0,0.55)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)
}

/**
 * Draw the ground bar with a decorative small-spike border along the top edge.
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

  // Decorative mini-spike row along the ground edge
  const miniW = 14
  const miniH = 12
  const offset = scrollX % miniW
  ctx.fillStyle = '#330000'
  for (let sx = -offset; sx < canvasWidth + miniW; sx += miniW) {
    ctx.beginPath()
    ctx.moveTo(sx + miniW / 2, groundY - miniH)
    ctx.lineTo(sx + miniW, groundY)
    ctx.lineTo(sx, groundY)
    ctx.closePath()
    ctx.fill()
  }
}

/**
 * Draw a robotic dragon facing right, with animated wing flap.
 */
export function drawCube(ctx, cubeState, timestamp = 0) {
  const { x, y, width, height } = cubeState
  const cx = x + width / 2
  const cy = y + height / 2
  const s = width * 1.1  // smaller than before
  const t = timestamp / 1000
  const flap = Math.sin(t * 9) * 0.5
  const tilt = cubeState.onGround ? 0 : -0.15

  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(tilt)
  ctx.save()
  ctx.shadowColor = '#00eeff'
  ctx.shadowBlur = 14

  // ── Tail ─────────────────────────────────────────────────────────────────
  ctx.strokeStyle = '#4488aa'
  ctx.lineWidth = s * 0.09
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-s * 0.55, s * 0.05)
  ctx.quadraticCurveTo(-s * 1.0, s * 0.0, -s * 1.15, -s * 0.38)
  ctx.stroke()
  // ice shard tail tip
  ctx.fillStyle = '#aaeeff'
  ctx.beginPath()
  ctx.moveTo(-s*1.15, -s*0.38)
  ctx.lineTo(-s*1.28, -s*0.54)
  ctx.lineTo(-s*1.18, -s*0.28)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#66ccee'
  ctx.beginPath()
  ctx.moveTo(-s*1.15, -s*0.38)
  ctx.lineTo(-s*1.05, -s*0.52)
  ctx.lineTo(-s*1.08, -s*0.28)
  ctx.closePath()
  ctx.fill()

  // ── Wings (icy membrane) ──────────────────────────────────────────────────
  // Back wing
  ctx.save()
  ctx.translate(-s*0.05, -s*0.08)
  ctx.rotate(flap - 0.25)
  ctx.fillStyle = 'rgba(100,200,240,0.25)'
  ctx.strokeStyle = '#00ccee'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(-s*0.28, -s*0.72)
  ctx.lineTo(s*0.02, -s*0.88)
  ctx.lineTo(s*0.28, -s*0.52)
  ctx.closePath()
  ctx.fill(); ctx.stroke()
  // wing spines
  ctx.strokeStyle = '#aaeeff'
  ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-s*0.14,-s*0.78); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(s*0.15,-s*0.68); ctx.stroke()
  ctx.restore()

  // Front wing
  ctx.save()
  ctx.translate(s*0.12, -s*0.08)
  ctx.rotate(-flap + 0.18)
  ctx.fillStyle = 'rgba(100,200,240,0.2)'
  ctx.strokeStyle = '#00ccee'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(s*0.08, -s*0.62)
  ctx.lineTo(s*0.42, -s*0.72)
  ctx.lineTo(s*0.32, -s*0.28)
  ctx.closePath()
  ctx.fill(); ctx.stroke()
  ctx.strokeStyle = '#aaeeff'
  ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(s*0.26,-s*0.58); ctx.stroke()
  ctx.restore()

  // ── Body with scales ──────────────────────────────────────────────────────
  // Main body
  ctx.fillStyle = '#1a3a4a'
  ctx.strokeStyle = '#44aacc'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.ellipse(0, s*0.04, s*0.58, s*0.24, 0, 0, Math.PI*2)
  ctx.fill(); ctx.stroke()

  // Scale rows (small arcs across body)
  ctx.strokeStyle = 'rgba(0,200,240,0.4)'
  ctx.lineWidth = 0.8
  for (let row = 0; row < 3; row++) {
    const ry = -s*0.1 + row * s*0.1
    for (let col = -3; col <= 3; col++) {
      const rx = col * s*0.16 + (row % 2) * s*0.08
      ctx.beginPath()
      ctx.arc(rx, ry, s*0.09, 0.2, Math.PI - 0.2)
      ctx.stroke()
    }
  }

  // Belly plates
  ctx.fillStyle = 'rgba(180,230,255,0.15)'
  ctx.beginPath()
  ctx.ellipse(s*0.05, s*0.14, s*0.35, s*0.12, 0, 0, Math.PI*2)
  ctx.fill()

  // ── Ice spines on back ────────────────────────────────────────────────────
  const spineColors = ['#aaeeff','#66ccee','#00aacc']
  for (let i = 0; i < 5; i++) {
    const sx = -s*0.38 + i * s*0.18
    const sh = s*(0.22 + (i===2?0.08:0))
    ctx.fillStyle = spineColors[i % 3]
    ctx.globalAlpha = 0.85
    ctx.beginPath()
    ctx.moveTo(sx, -s*0.22)
    ctx.lineTo(sx + s*0.05, -s*0.22 - sh)
    ctx.lineTo(sx + s*0.1, -s*0.22)
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = 1
  }

  // ── Legs ──────────────────────────────────────────────────────────────────
  ctx.strokeStyle = '#336688'
  ctx.lineWidth = s*0.07
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(s*0.28, s*0.22); ctx.lineTo(s*0.34, s*0.44); ctx.lineTo(s*0.26, s*0.54)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-s*0.18, s*0.22); ctx.lineTo(-s*0.24, s*0.44); ctx.lineTo(-s*0.16, s*0.54)
  ctx.stroke()
  // claws
  ctx.strokeStyle = '#aaeeff'
  ctx.lineWidth = s*0.025
  for (let c = -1; c <= 1; c++) {
    ctx.beginPath(); ctx.moveTo(s*0.26+c*s*0.04,s*0.54); ctx.lineTo(s*0.26+c*s*0.06,s*0.63); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(-s*0.16+c*s*0.04,s*0.54); ctx.lineTo(-s*0.16+c*s*0.06,s*0.63); ctx.stroke()
  }

  // ── Neck ──────────────────────────────────────────────────────────────────
  ctx.fillStyle = '#1a3a4a'
  ctx.strokeStyle = '#44aacc'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(s*0.45, -s*0.04)
  ctx.quadraticCurveTo(s*0.65, -s*0.28, s*0.56, -s*0.46)
  ctx.quadraticCurveTo(s*0.76, -s*0.26, s*0.66, -s*0.04)
  ctx.closePath()
  ctx.fill(); ctx.stroke()
  // neck scales
  ctx.strokeStyle = 'rgba(0,200,240,0.35)'
  ctx.lineWidth = 0.7
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.arc(s*0.58, -s*(0.1+i*0.12), s*0.07, 0.3, Math.PI-0.3)
    ctx.stroke()
  }

  // ── Head ──────────────────────────────────────────────────────────────────
  ctx.fillStyle = '#1e4055'
  ctx.strokeStyle = '#44aacc'
  ctx.lineWidth = 1.8
  // skull
  ctx.beginPath()
  ctx.moveTo(s*0.56, -s*0.68)
  ctx.lineTo(s*0.6, -s*0.46)
  ctx.lineTo(s*0.88, -s*0.44)
  ctx.lineTo(s*1.08, -s*0.5)  // snout tip
  ctx.lineTo(s*1.0, -s*0.7)
  ctx.lineTo(s*0.72, -s*0.76)
  ctx.closePath()
  ctx.fill(); ctx.stroke()

  // Upper jaw teeth
  ctx.fillStyle = '#ddeeff'
  for (let i = 0; i < 4; i++) {
    const tx = s*(0.72 + i*0.08)
    ctx.beginPath()
    ctx.moveTo(tx, -s*0.46)
    ctx.lineTo(tx+s*0.03, -s*0.38)
    ctx.lineTo(tx+s*0.06, -s*0.46)
    ctx.closePath()
    ctx.fill()
  }

  // Lower jaw
  ctx.fillStyle = '#1a3a4a'
  ctx.strokeStyle = '#44aacc'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(s*0.62, -s*0.46)
  ctx.quadraticCurveTo(s*0.88, -s*0.32, s*1.06, -s*0.44)
  ctx.quadraticCurveTo(s*0.88, -s*0.42, s*0.62, -s*0.46)
  ctx.closePath()
  ctx.fill(); ctx.stroke()

  // Lower teeth
  ctx.fillStyle = '#ddeeff'
  for (let i = 0; i < 3; i++) {
    const tx = s*(0.74 + i*0.09)
    ctx.beginPath()
    ctx.moveTo(tx, -s*0.42)
    ctx.lineTo(tx+s*0.025, -s*0.34)
    ctx.lineTo(tx+s*0.05, -s*0.42)
    ctx.closePath()
    ctx.fill()
  }

  // Glowing cyan eye
  ctx.fillStyle = '#001a22'
  ctx.beginPath()
  ctx.ellipse(s*0.82, -s*0.62, s*0.07, s*0.055, -0.2, 0, Math.PI*2)
  ctx.fill()
  ctx.fillStyle = '#00eeff'
  ctx.shadowColor = '#00eeff'
  ctx.shadowBlur = 12
  ctx.beginPath()
  ctx.ellipse(s*0.82, -s*0.62, s*0.045, s*0.035, -0.2, 0, Math.PI*2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.shadowBlur = 0
  ctx.beginPath()
  ctx.arc(s*0.83, -s*0.635, s*0.015, 0, Math.PI*2)
  ctx.fill()
  ctx.shadowBlur = 14

  // Ice horns
  ctx.fillStyle = '#aaeeff'
  ctx.beginPath()
  ctx.moveTo(s*0.7, -s*0.76)
  ctx.lineTo(s*0.64, -s*1.0)
  ctx.lineTo(s*0.76, -s*0.78)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#66ccee'
  ctx.beginPath()
  ctx.moveTo(s*0.76, -s*0.74)
  ctx.lineTo(s*0.72, -s*0.92)
  ctx.lineTo(s*0.82, -s*0.75)
  ctx.closePath()
  ctx.fill()

  // ── Ice breath ────────────────────────────────────────────────────────────
  const bp = 0.7 + Math.sin(t*11)*0.3
  ctx.globalAlpha = bp
  ctx.shadowColor = '#00eeff'
  ctx.shadowBlur = 18
  // outer mist
  ctx.fillStyle = 'rgba(0,180,255,0.35)'
  ctx.beginPath()
  ctx.moveTo(s*1.06, -s*0.5)
  ctx.quadraticCurveTo(s*1.4, -s*0.28, s*1.7, -s*0.42)
  ctx.quadraticCurveTo(s*1.4, -s*0.58, s*1.06, -s*0.5)
  ctx.closePath()
  ctx.fill()
  // inner beam
  ctx.fillStyle = 'rgba(180,240,255,0.8)'
  ctx.beginPath()
  ctx.moveTo(s*1.07, -s*0.5)
  ctx.quadraticCurveTo(s*1.32, -s*0.38, s*1.5, -s*0.44)
  ctx.quadraticCurveTo(s*1.32, -s*0.52, s*1.07, -s*0.5)
  ctx.closePath()
  ctx.fill()
  ctx.globalAlpha = 1

  ctx.restore()
  ctx.restore()
}

/**
 * Draw an enemy dragon (red, facing left) at screen position (cx, cy).
 */
export function drawEnemyDragon(ctx, cx, cy, size, timestamp = 0) {
  const s = size
  const t = timestamp / 1000
  const flap = Math.sin(t * 11) * 0.55

  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(-1, 1) // face left

  ctx.save()
  ctx.shadowColor = '#ff3300'
  ctx.shadowBlur = 16

  // ── Bony tail ─────────────────────────────────────────────────────────────
  ctx.strokeStyle = '#331100'
  ctx.lineWidth = s * 0.08
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-s*0.5, s*0.04)
  ctx.quadraticCurveTo(-s*0.9, s*0.0, -s*1.05, -s*0.35)
  ctx.stroke()
  // tail spikes
  ctx.fillStyle = '#cc2200'
  for (let i = 0; i < 3; i++) {
    const tx = -s*(0.6+i*0.15)
    const ty = -s*(0.05+i*0.1)
    ctx.beginPath()
    ctx.moveTo(tx, ty)
    ctx.lineTo(tx-s*0.06, ty-s*0.14)
    ctx.lineTo(tx+s*0.04, ty-s*0.02)
    ctx.closePath()
    ctx.fill()
  }

  // ── Torn wings ────────────────────────────────────────────────────────────
  ctx.save()
  ctx.translate(-s*0.05, -s*0.08)
  ctx.rotate(flap - 0.3)
  ctx.fillStyle = 'rgba(80,0,0,0.7)'
  ctx.strokeStyle = '#cc2200'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(-s*0.25, -s*0.68)
  ctx.lineTo(-s*0.1, -s*0.5)
  ctx.lineTo(s*0.0, -s*0.82)
  ctx.lineTo(s*0.1, -s*0.58)
  ctx.lineTo(s*0.25, -s*0.48)
  ctx.closePath()
  ctx.fill(); ctx.stroke()
  // bone ribs on wing
  ctx.strokeStyle = '#ff4400'
  ctx.lineWidth = 0.8
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-s*0.12,-s*0.72); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(s*0.0,-s*0.82); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(s*0.12,-s*0.6); ctx.stroke()
  ctx.restore()

  ctx.save()
  ctx.translate(s*0.1, -s*0.08)
  ctx.rotate(-flap + 0.2)
  ctx.fillStyle = 'rgba(60,0,0,0.65)'
  ctx.strokeStyle = '#cc2200'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(s*0.06, -s*0.58)
  ctx.lineTo(s*0.2, -s*0.42)
  ctx.lineTo(s*0.38, -s*0.66)
  ctx.lineTo(s*0.3, -s*0.26)
  ctx.closePath()
  ctx.fill(); ctx.stroke()
  ctx.strokeStyle = '#ff4400'
  ctx.lineWidth = 0.8
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(s*0.22,-s*0.56); ctx.stroke()
  ctx.restore()

  // ── Skeletal body ─────────────────────────────────────────────────────────
  // Body shape — angular, not oval
  ctx.fillStyle = '#1a0500'
  ctx.strokeStyle = '#cc2200'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(-s*0.55, s*0.08)
  ctx.lineTo(-s*0.5, -s*0.2)
  ctx.lineTo(-s*0.2, -s*0.28)
  ctx.lineTo(s*0.3, -s*0.24)
  ctx.lineTo(s*0.55, -s*0.04)
  ctx.lineTo(s*0.5, s*0.22)
  ctx.lineTo(s*0.1, s*0.28)
  ctx.lineTo(-s*0.3, s*0.22)
  ctx.closePath()
  ctx.fill(); ctx.stroke()

  // Rib bones across body
  ctx.strokeStyle = '#441100'
  ctx.lineWidth = 1.2
  for (let i = 0; i < 4; i++) {
    const rx = -s*0.3 + i*s*0.2
    ctx.beginPath()
    ctx.moveTo(rx, -s*0.22)
    ctx.quadraticCurveTo(rx+s*0.05, s*0.0, rx, s*0.2)
    ctx.stroke()
  }

  // Dorsal spikes
  ctx.fillStyle = '#ff2200'
  const spikeSizes = [0.18, 0.24, 0.2, 0.15, 0.12]
  for (let i = 0; i < 5; i++) {
    const sx = -s*0.35 + i*s*0.18
    ctx.beginPath()
    ctx.moveTo(sx, -s*0.26)
    ctx.lineTo(sx+s*0.04, -s*0.26-s*spikeSizes[i])
    ctx.lineTo(sx+s*0.08, -s*0.26)
    ctx.closePath()
    ctx.fill()
  }

  // ── Clawed legs ───────────────────────────────────────────────────────────
  ctx.strokeStyle = '#441100'
  ctx.lineWidth = s*0.065
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(s*0.25, s*0.22); ctx.lineTo(s*0.3, s*0.44); ctx.lineTo(s*0.22, s*0.52)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-s*0.15, s*0.22); ctx.lineTo(-s*0.2, s*0.44); ctx.lineTo(-s*0.12, s*0.52)
  ctx.stroke()
  ctx.strokeStyle = '#ff4400'
  ctx.lineWidth = s*0.022
  for (let c = -1; c <= 1; c++) {
    ctx.beginPath(); ctx.moveTo(s*0.22+c*s*0.04,s*0.52); ctx.lineTo(s*0.22+c*s*0.07,s*0.62); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(-s*0.12+c*s*0.04,s*0.52); ctx.lineTo(-s*0.12+c*s*0.07,s*0.62); ctx.stroke()
  }

  // ── Neck ──────────────────────────────────────────────────────────────────
  ctx.fillStyle = '#1a0500'
  ctx.strokeStyle = '#cc2200'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(s*0.42, -s*0.04)
  ctx.lineTo(s*0.52, -s*0.28)
  ctx.lineTo(s*0.6, -s*0.44)
  ctx.lineTo(s*0.72, -s*0.28)
  ctx.lineTo(s*0.64, -s*0.04)
  ctx.closePath()
  ctx.fill(); ctx.stroke()

  // ── Skull head ────────────────────────────────────────────────────────────
  ctx.fillStyle = '#200800'
  ctx.strokeStyle = '#cc2200'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(s*0.54, -s*0.7)
  ctx.lineTo(s*0.58, -s*0.46)
  ctx.lineTo(s*0.82, -s*0.42)
  ctx.lineTo(s*1.04, -s*0.48)
  ctx.lineTo(s*1.06, -s*0.62)
  ctx.lineTo(s*0.96, -s*0.76)
  ctx.lineTo(s*0.7, -s*0.78)
  ctx.closePath()
  ctx.fill(); ctx.stroke()

  // Skull cracks
  ctx.strokeStyle = '#ff2200'
  ctx.lineWidth = 0.7
  ctx.beginPath(); ctx.moveTo(s*0.72,-s*0.76); ctx.lineTo(s*0.76,-s*0.62); ctx.lineTo(s*0.7,-s*0.52); ctx.stroke()

  // Upper fangs
  ctx.fillStyle = '#ffddcc'
  for (let i = 0; i < 4; i++) {
    const tx = s*(0.7+i*0.08)
    ctx.beginPath()
    ctx.moveTo(tx, -s*0.44)
    ctx.lineTo(tx+s*0.025, -s*0.34)
    ctx.lineTo(tx+s*0.05, -s*0.44)
    ctx.closePath()
    ctx.fill()
  }

  // Lower jaw
  ctx.fillStyle = '#1a0500'
  ctx.strokeStyle = '#cc2200'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(s*0.6, -s*0.46)
  ctx.quadraticCurveTo(s*0.85, -s*0.3, s*1.02, -s*0.42)
  ctx.quadraticCurveTo(s*0.85, -s*0.44, s*0.6, -s*0.46)
  ctx.closePath()
  ctx.fill(); ctx.stroke()

  // Lower fangs
  ctx.fillStyle = '#ffddcc'
  for (let i = 0; i < 3; i++) {
    const tx = s*(0.72+i*0.09)
    ctx.beginPath()
    ctx.moveTo(tx, -s*0.4)
    ctx.lineTo(tx+s*0.02, -s*0.32)
    ctx.lineTo(tx+s*0.04, -s*0.4)
    ctx.closePath()
    ctx.fill()
  }

  // Glowing red eye socket
  ctx.fillStyle = '#000'
  ctx.beginPath()
  ctx.ellipse(s*0.8, -s*0.62, s*0.07, s*0.055, -0.15, 0, Math.PI*2)
  ctx.fill()
  ctx.fillStyle = '#ff2200'
  ctx.shadowColor = '#ff0000'
  ctx.shadowBlur = 14
  ctx.beginPath()
  ctx.ellipse(s*0.8, -s*0.62, s*0.04, s*0.032, -0.15, 0, Math.PI*2)
  ctx.fill()
  ctx.fillStyle = '#ffaa00'
  ctx.shadowBlur = 0
  ctx.beginPath()
  ctx.arc(s*0.81, -s*0.628, s*0.012, 0, Math.PI*2)
  ctx.fill()

  // Curved horn
  ctx.strokeStyle = '#882200'
  ctx.lineWidth = s*0.045
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(s*0.68, -s*0.78)
  ctx.quadraticCurveTo(s*0.58, -s*0.98, s*0.65, -s*1.05)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(s*0.78, -s*0.76)
  ctx.quadraticCurveTo(s*0.72, -s*0.9, s*0.76, -s*0.96)
  ctx.stroke()

  // Fire breath
  const bp = 0.65 + Math.sin(t*13)*0.35
  ctx.globalAlpha = bp
  ctx.fillStyle = 'rgba(255,60,0,0.55)'
  ctx.shadowColor = '#ff4400'
  ctx.shadowBlur = 16
  ctx.beginPath()
  ctx.moveTo(s*1.03, -s*0.5)
  ctx.quadraticCurveTo(s*1.38, -s*0.3, s*1.65, -s*0.44)
  ctx.quadraticCurveTo(s*1.38, -s*0.58, s*1.03, -s*0.5)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = 'rgba(255,180,0,0.8)'
  ctx.beginPath()
  ctx.moveTo(s*1.04, -s*0.5)
  ctx.quadraticCurveTo(s*1.28, -s*0.38, s*1.44, -s*0.46)
  ctx.quadraticCurveTo(s*1.28, -s*0.52, s*1.04, -s*0.5)
  ctx.closePath()
  ctx.fill()
  ctx.globalAlpha = 1

  ctx.restore()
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
    const tipX = screenX + obstacle.width / 2
    const baseY = obstacle.y + obstacle.height
    const baseLeft = screenX
    const baseRight = screenX + obstacle.width

    // Red glow behind spike
    ctx.save()
    ctx.shadowColor = SPIKE_GLOW
    ctx.shadowBlur = 18

    // Shadow side
    ctx.fillStyle = SPIKE_SHADOW_COLOR
    ctx.beginPath()
    ctx.moveTo(tipX, obstacle.y)
    ctx.lineTo(baseRight, baseY)
    ctx.lineTo(tipX, baseY)
    ctx.closePath()
    ctx.fill()

    // Light side
    ctx.fillStyle = SPIKE_COLOR
    ctx.beginPath()
    ctx.moveTo(tipX, obstacle.y)
    ctx.lineTo(tipX, baseY)
    ctx.lineTo(baseLeft, baseY)
    ctx.closePath()
    ctx.fill()

    ctx.restore()
  } else {
    ctx.fillStyle = BLOCK_COLOR
    ctx.fillRect(screenX, obstacle.y, obstacle.width, obstacle.height)
    ctx.strokeStyle = BLOCK_BORDER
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
  ctx.strokeStyle = PLATFORM_BORDER
  ctx.lineWidth = 1
  ctx.strokeRect(screenX, platform.y, platform.width, platform.height)
}

/**
 * Draw the Titanboa — a MASSIVE terrifying fire serpent boss.
 */
export function drawTitanboa(ctx, boa, timestamp = 0) {
  const t = timestamp / 1000
  const segs = boa.segments
  if (!segs || segs.length === 0) return

  const SEG_R = 32   // huge segments
  const pulse = 0.6 + Math.sin(t * 6) * 0.4
  const MAX_HP = 12

  ctx.save()

  // ── Body segments (back to front) ─────────────────────────────────────────
  for (let i = segs.length - 1; i >= 1; i--) {
    const seg = segs[i]
    const ratio = i / segs.length  // 1 = tail, 0 = head
    const r = SEG_R * (0.4 + (1 - ratio) * 0.75)

    // Deep blood-red body
    const rr = Math.floor(140 + (1 - ratio) * 100)
    const gg = Math.floor(0 + (1 - ratio) * 20)
    ctx.fillStyle = `rgb(${rr},${gg},0)`

    // Outer glow ring
    ctx.shadowColor = '#ff2200'
    ctx.shadowBlur = 18 * (1 - ratio * 0.6)
    ctx.beginPath()
    ctx.arc(seg.x, seg.y, r, 0, Math.PI * 2)
    ctx.fill()

    // Dark belly stripe
    ctx.fillStyle = `rgba(60,0,0,0.55)`
    ctx.beginPath()
    ctx.ellipse(seg.x, seg.y + r * 0.3, r * 0.55, r * 0.38, 0, 0, Math.PI * 2)
    ctx.fill()

    // Scale arc on every other segment
    if (i % 2 === 0) {
      ctx.shadowBlur = 0
      ctx.strokeStyle = `rgba(255,60,0,0.45)`
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(seg.x, seg.y, r * 0.72, 0.4, Math.PI - 0.4)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(seg.x, seg.y - r * 0.2, r * 0.5, 0.5, Math.PI - 0.5)
      ctx.stroke()
    }

    // Dorsal spines on top segments
    if (i % 3 === 0 && ratio < 0.85) {
      const prev = segs[i - 1]
      const angle = Math.atan2(seg.y - prev.y, seg.x - prev.x) - Math.PI / 2
      const sh = r * (0.7 + (1 - ratio) * 0.5)
      ctx.shadowColor = '#ff4400'; ctx.shadowBlur = 8
      ctx.fillStyle = '#cc1100'
      ctx.save()
      ctx.translate(seg.x, seg.y)
      ctx.rotate(angle)
      ctx.beginPath()
      ctx.moveTo(-r * 0.18, -r * 0.3)
      ctx.lineTo(0, -r * 0.3 - sh)
      ctx.lineTo(r * 0.18, -r * 0.3)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }

    // Fire aura near head (first 8 segs)
    if (i < 8) {
      ctx.fillStyle = `rgba(255,80,0,${0.18 * pulse * (1 - i / 8)})`
      ctx.shadowBlur = 0
      ctx.beginPath()
      ctx.arc(seg.x, seg.y, r * 1.7, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // ── Head ──────────────────────────────────────────────────────────────────
  const head = segs[0]
  const neck = segs[1] || head
  const headAngle = Math.atan2(head.y - neck.y, head.x - neck.x)

  ctx.save()
  ctx.translate(head.x, head.y)
  ctx.rotate(headAngle)
  ctx.shadowColor = '#ff2200'
  ctx.shadowBlur = 30

  // Skull — wide, flat, terrifying
  ctx.fillStyle = '#aa1100'
  ctx.strokeStyle = '#ff3300'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(72, 0)        // snout tip
  ctx.lineTo(55, -38)      // upper jaw top
  ctx.lineTo(10, -44)      // crown
  ctx.lineTo(-30, -36)     // back top
  ctx.lineTo(-40, 0)       // back
  ctx.lineTo(-30, 36)      // back bottom
  ctx.lineTo(10, 44)       // crown bottom
  ctx.lineTo(55, 38)       // lower jaw
  ctx.closePath()
  ctx.fill(); ctx.stroke()

  // Forehead ridge
  ctx.fillStyle = '#cc2200'
  ctx.beginPath()
  ctx.moveTo(50, -38)
  ctx.quadraticCurveTo(20, -52, -10, -44)
  ctx.quadraticCurveTo(20, -40, 50, -38)
  ctx.closePath()
  ctx.fill()

  // Upper jaw / snout
  ctx.fillStyle = '#991100'
  ctx.beginPath()
  ctx.moveTo(72, 0)
  ctx.lineTo(55, -38)
  ctx.lineTo(30, -30)
  ctx.lineTo(20, -10)
  ctx.closePath()
  ctx.fill()

  // Lower jaw (open)
  ctx.fillStyle = '#770e00'
  ctx.strokeStyle = '#ff3300'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(70, 6)
  ctx.quadraticCurveTo(44, 52, -20, 38)
  ctx.lineTo(-20, 22)
  ctx.quadraticCurveTo(40, 32, 68, 6)
  ctx.closePath()
  ctx.fill(); ctx.stroke()

  // Mouth interior glow
  ctx.fillStyle = 'rgba(255,60,0,0.35)'
  ctx.beginPath()
  ctx.moveTo(68, 4)
  ctx.quadraticCurveTo(40, 40, -10, 30)
  ctx.lineTo(-10, 22)
  ctx.quadraticCurveTo(38, 28, 66, 4)
  ctx.closePath()
  ctx.fill()

  // Upper fangs (large)
  ctx.fillStyle = '#ffeecc'
  ctx.shadowColor = '#ffaa00'; ctx.shadowBlur = 6
  const ufangs = [[60,-6,52,-32,44,-6],[42,-4,36,-26,28,-4],[24,-2,20,-20,14,-2]]
  for (const [ax,ay,bx,by,cx2,cy2] of ufangs) {
    ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(bx,by); ctx.lineTo(cx2,cy2); ctx.closePath(); ctx.fill()
  }
  // Lower fangs
  const lfangs = [[58,8,50,34,42,8],[40,6,34,28,26,6],[22,4,18,22,12,4]]
  for (const [ax,ay,bx,by,cx2,cy2] of lfangs) {
    ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(bx,by); ctx.lineTo(cx2,cy2); ctx.closePath(); ctx.fill()
  }
  ctx.shadowBlur = 0

  // Glowing fire eyes (two — snake has two eyes)
  for (const [ex, ey] of [[22, -22], [8, -28]]) {
    ctx.fillStyle = '#000'
    ctx.beginPath(); ctx.ellipse(ex, ey, 11, 8, 0.3, 0, Math.PI*2); ctx.fill()
    ctx.fillStyle = '#ff4400'
    ctx.shadowColor = '#ff2200'; ctx.shadowBlur = 16
    ctx.beginPath(); ctx.ellipse(ex, ey, 7, 5, 0.3, 0, Math.PI*2); ctx.fill()
    ctx.fillStyle = '#ffcc00'
    ctx.shadowBlur = 0
    ctx.beginPath(); ctx.arc(ex+1, ey, 3, 0, Math.PI*2); ctx.fill()
    // slit pupil
    ctx.fillStyle = '#000'
    ctx.beginPath(); ctx.ellipse(ex+1, ey, 1.2, 4.5, 0.3, 0, Math.PI*2); ctx.fill()
  }

  // Crown spines
  ctx.fillStyle = '#ff2200'
  ctx.shadowColor = '#ff4400'; ctx.shadowBlur = 10
  const crownSpines = [[-5,-44,0,-72,8,-44],[10,-44,16,-68,24,-44],[28,-42,32,-60,40,-42]]
  for (const [ax,ay,bx,by,cx2,cy2] of crownSpines) {
    ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(bx,by); ctx.lineTo(cx2,cy2); ctx.closePath(); ctx.fill()
  }

  // Fire breath
  const bp = 0.55 + Math.sin(t * 14) * 0.45
  ctx.globalAlpha = bp
  ctx.shadowColor = '#ff4400'; ctx.shadowBlur = 28
  // outer flame
  ctx.fillStyle = 'rgba(255,60,0,0.55)'
  ctx.beginPath()
  ctx.moveTo(70, 10)
  ctx.quadraticCurveTo(130, 40, 190, 15)
  ctx.quadraticCurveTo(130, -10, 70, 10)
  ctx.closePath()
  ctx.fill()
  // inner flame
  ctx.fillStyle = 'rgba(255,200,0,0.85)'
  ctx.beginPath()
  ctx.moveTo(71, 8)
  ctx.quadraticCurveTo(118, 22, 158, 10)
  ctx.quadraticCurveTo(118, -2, 71, 8)
  ctx.closePath()
  ctx.fill()
  // core
  ctx.fillStyle = 'rgba(255,255,200,0.9)'
  ctx.beginPath()
  ctx.moveTo(72, 5)
  ctx.quadraticCurveTo(100, 12, 120, 7)
  ctx.quadraticCurveTo(100, 2, 72, 5)
  ctx.closePath()
  ctx.fill()
  ctx.globalAlpha = 1

  ctx.restore()

  // ── HP bar ────────────────────────────────────────────────────────────────
  if (boa.hp > 0) {
    const barW = 120
    const barH = 12
    const bx = head.x - barW / 2
    const by = head.y - 80
    ctx.fillStyle = '#220000'
    ctx.fillRect(bx - 2, by - 2, barW + 4, barH + 4)
    ctx.fillStyle = '#ff2200'
    ctx.fillRect(bx, by, barW * (boa.hp / MAX_HP), barH)
    // pulsing glow on bar
    ctx.fillStyle = `rgba(255,100,0,${0.3 + Math.sin(t*8)*0.2})`
    ctx.fillRect(bx, by, barW * (boa.hp / MAX_HP), barH)
    ctx.strokeStyle = '#ff6600'
    ctx.lineWidth = 1.5
    ctx.strokeRect(bx, by, barW, barH)
    ctx.fillStyle = '#ffcc00'
    ctx.font = 'bold 11px monospace'
    ctx.textAlign = 'center'
    ctx.shadowColor = '#ff4400'; ctx.shadowBlur = 8
    ctx.fillText('⚠ TITANBOA ⚠', head.x, by - 5)
    ctx.shadowBlur = 0
  }

  ctx.restore()
}

/**
 * Compose a full frame.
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
export function drawFrame(ctx, { cubeState, levelData, scrollX, canvasWidth, canvasHeight, groundY, timestamp = 0, enemies = [], fireballs = [], playerFireballs = [], boa = null }) {
  drawBackground(ctx, canvasWidth, canvasHeight)
  drawGround(ctx, scrollX, canvasWidth, canvasHeight, groundY)

  for (const obj of levelData) {
    if (obj.type === 'platform') drawPlatform(ctx, obj, scrollX)
  }
  for (const obj of levelData) {
    if (obj.type === 'spike' || obj.type === 'block') drawObstacle(ctx, obj, scrollX)
  }

  // Draw titanboa
  if (boa) drawTitanboa(ctx, boa, timestamp)

  for (const e of enemies) drawEnemyDragon(ctx, e.x, e.y, e.size, timestamp)

  // Enemy fireballs (orange)
  for (const fb of fireballs) {
    const pulse = 0.8 + Math.sin(timestamp/50) * 0.2
    ctx.save()
    ctx.shadowColor = '#ff4400'; ctx.shadowBlur = 16
    ctx.fillStyle = `rgba(255,80,0,${0.6*pulse})`
    ctx.beginPath(); ctx.arc(fb.x, fb.y, fb.r*1.6, 0, Math.PI*2); ctx.fill()
    ctx.fillStyle = '#ffee00'
    ctx.beginPath(); ctx.arc(fb.x, fb.y, fb.r, 0, Math.PI*2); ctx.fill()
    ctx.restore()
  }

  // Player fireballs (cyan ice)
  for (const fb of playerFireballs) {
    ctx.save()
    ctx.shadowColor = '#00eeff'; ctx.shadowBlur = 18
    ctx.fillStyle = 'rgba(0,180,255,0.5)'
    ctx.beginPath(); ctx.arc(fb.x, fb.y, fb.r*1.8, 0, Math.PI*2); ctx.fill()
    ctx.fillStyle = '#aaeeff'
    ctx.beginPath(); ctx.arc(fb.x, fb.y, fb.r, 0, Math.PI*2); ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.beginPath(); ctx.arc(fb.x, fb.y, fb.r*0.4, 0, Math.PI*2); ctx.fill()
    ctx.restore()
  }

  drawCube(ctx, cubeState, timestamp)
}
