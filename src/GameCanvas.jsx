import { useRef, useEffect, useImperativeHandle, forwardRef } from 'react'
import { updatePhysics } from './PhysicsEngine.js'
import { drawFrame } from './Renderer.js'
import * as AudioManager from './AudioManager.js'
import { LEVEL_DATA, LEVEL_LENGTH_PX } from './levelData.js'

export const CANVAS_WIDTH = 800
export const CANVAS_HEIGHT = 480
export const GROUND_Y = 440

const CUBE_SIZE = 40

const INITIAL_CUBE_STATE = {
  x: 160,
  y: GROUND_Y - CUBE_SIZE,  // top of cube sits on top of ground
  vy: 0,
  rotation: 0,
  onGround: true,
  width: CUBE_SIZE,
  height: CUBE_SIZE,
  scrollX: 0,
}

const GameCanvas = forwardRef(function GameCanvas({ onDeath, onWin, onProgressUpdate }, ref) {
  const canvasRef = useRef(null)
  const cubeStateRef = useRef({ ...INITIAL_CUBE_STATE })
  const frameIdRef = useRef(null)
  const isRunningRef = useRef(false)
  const inputStateRef = useRef({ spaceHeld: false, firePressed: false })
  const lastTimestampRef = useRef(null)
  const enemiesRef = useRef([])
  const fireballsRef = useRef([])
  const playerFireballsRef = useRef([])
  const nextSpawnRef = useRef(3000)
  const boaRef = useRef(null)
  const boaSpawnedRef = useRef(false)
  const fireCooldownRef = useRef(0)

  useImperativeHandle(ref, () => ({
    startGame,
    stopGame,
    resetGame,
  }))

  function startGame() {
    cubeStateRef.current = { ...INITIAL_CUBE_STATE }
    isRunningRef.current = true
    lastTimestampRef.current = null

    if (frameIdRef.current) {
      cancelAnimationFrame(frameIdRef.current)
    }

    frameIdRef.current = requestAnimationFrame(loop)
  }

  function stopGame() {
    if (frameIdRef.current) {
      cancelAnimationFrame(frameIdRef.current)
      frameIdRef.current = null
    }
    isRunningRef.current = false
  }

  function resetGame() {
    stopGame()
    cubeStateRef.current = { ...INITIAL_CUBE_STATE }
    inputStateRef.current.spaceHeld = false
    inputStateRef.current.firePressed = false
    enemiesRef.current = []
    fireballsRef.current = []
    playerFireballsRef.current = []
    nextSpawnRef.current = 3000
    boaRef.current = null
    boaSpawnedRef.current = false
    fireCooldownRef.current = 0
    startGame()
  }

  function loop(timestamp) {
    if (!isRunningRef.current) return

    if (lastTimestampRef.current === null) {
      lastTimestampRef.current = timestamp
    }

    const dt = Math.min((timestamp - lastTimestampRef.current) / 1000, 0.05)
    lastTimestampRef.current = timestamp

    const { cubeState: next, event } = updatePhysics(
      cubeStateRef.current,
      LEVEL_DATA,
      dt,
      inputStateRef.current.spaceHeld,
      GROUND_Y
    )
    cubeStateRef.current = next

    const playerCx = next.x + next.width / 2
    const playerCy = next.y + next.height / 2
    let hitEnemy = false
    const progress = Math.max(0, Math.min(100, Math.round((next.scrollX / LEVEL_LENGTH_PX) * 100)))

    // ── Player fireballs (F key) ──────────────────────────────────────────────
    fireCooldownRef.current = Math.max(0, fireCooldownRef.current - dt)
    if (inputStateRef.current.firePressed && fireCooldownRef.current <= 0) {
      inputStateRef.current.firePressed = false
      fireCooldownRef.current = 0.5
      playerFireballsRef.current.push({ x: playerCx + 30, y: playerCy, vx: 600, vy: 0, r: 10 })
    }

    // ── Spawn titanboa at 15% ─────────────────────────────────────────────────
    if (progress >= 15 && !boaSpawnedRef.current) {
      boaSpawnedRef.current = true
      const numSegs = 40
      boaRef.current = {
        segments: Array.from({ length: numSegs }, (_, i) => ({
          x: CANVAS_WIDTH + 200 + i * 48,
          y: GROUND_Y - 160,
        })),
        hp: 12,
        phase: 'enter',
        angle: 0,
        wrapProgress: 0,
        fireTimer: 2.5,
      }
    }

    // ── Update titanboa ───────────────────────────────────────────────────────
    if (boaRef.current && boaRef.current.hp > 0) {
      const boa = boaRef.current
      const head = boa.segments[0]
      const SEG_DIST = 46
      const t = timestamp / 1000

      if (boa.phase === 'enter') {
        // Slide head toward center-right of screen
        const targetX = CANVAS_WIDTH * 0.72
        const targetY = CANVAS_HEIGHT * 0.45
        const dx = targetX - head.x
        const dy = targetY - head.y
        const dist = Math.sqrt(dx*dx+dy*dy)
        const speed = 180
        if (dist > 4) {
          head.x += (dx/dist)*speed*dt
          head.y += (dy/dist)*speed*dt
        } else {
          boa.phase = 'circle'
          boa.angle = Math.atan2(head.y - playerCy, head.x - playerCx)
        }
      } else if (boa.phase === 'circle') {
        // Orbit around player, tightening
        boa.angle += 1.8 * dt
        const radius = Math.max(80, 200 - boa.wrapProgress * 120)
        boa.wrapProgress = Math.min(1, boa.wrapProgress + dt * 0.18)
        head.x = playerCx + Math.cos(boa.angle) * radius
        head.y = playerCy + Math.sin(boa.angle) * radius
        if (boa.wrapProgress >= 1) boa.phase = 'wrap'

        // Boa fires fireballs periodically
        boa.fireTimer -= dt
        if (boa.fireTimer <= 0) {
          boa.fireTimer = 2.2
          const fdx = playerCx - head.x
          const fdy = playerCy - head.y
          const flen = Math.sqrt(fdx*fdx+fdy*fdy)||1
          fireballsRef.current.push({ x: head.x, y: head.y, vx:(fdx/flen)*320, vy:(fdy/flen)*320, r:12, isBoa:true })
        }
      } else if (boa.phase === 'wrap') {
        // Lunge straight at player
        const dx = playerCx - head.x
        const dy = playerCy - head.y
        const dist = Math.sqrt(dx*dx+dy*dy)||1
        head.x += (dx/dist)*260*dt
        head.y += (dy/dist)*260*dt
        // Hit player
        if (dist < 28) hitEnemy = true
      }

      // Chain segments follow head
      for (let i = 1; i < boa.segments.length; i++) {
        const prev = boa.segments[i-1]
        const seg = boa.segments[i]
        const dx = seg.x - prev.x
        const dy = seg.y - prev.y
        const dist = Math.sqrt(dx*dx+dy*dy)||1
        if (dist > SEG_DIST) {
          seg.x = prev.x + (dx/dist)*SEG_DIST
          seg.y = prev.y + (dy/dist)*SEG_DIST
        }
      }

      // Player fireballs hit boa head or any segment
      playerFireballsRef.current = playerFireballsRef.current.filter(fb => {
        // Check head
        const hdx = fb.x - head.x
        const hdy = fb.y - head.y
        if (Math.sqrt(hdx*hdx+hdy*hdy) < fb.r + 40) {
          boa.hp--
          if (boa.hp <= 0) { boa.phase = 'dead'; boaRef.current = null }
          return false
        }
        // Check body segments (every 3rd for perf)
        for (let si = 3; si < boa.segments.length; si += 3) {
          const seg = boa.segments[si]
          const sdx = fb.x - seg.x
          const sdy = fb.y - seg.y
          if (Math.sqrt(sdx*sdx+sdy*sdy) < fb.r + 28) {
            boa.hp--
            if (boa.hp <= 0) { boa.phase = 'dead'; boaRef.current = null }
            return false
          }
        }
        return true
      })
    }

    // ── Move player fireballs first ───────────────────────────────────────────
    playerFireballsRef.current.forEach(fb => {
      fb.x += fb.vx * dt
      fb.y += fb.vy * dt
    })
    // Remove out-of-bounds player fireballs
    playerFireballsRef.current = playerFireballsRef.current.filter(
      fb => fb.x <= CANVAS_WIDTH + 40 && fb.y >= -20 && fb.y <= GROUND_Y + 20
    )

    // ── Enemy dragons ─────────────────────────────────────────────────────────
    nextSpawnRef.current -= dt * 1000
    if (nextSpawnRef.current <= 0) {
      const size = 28 + Math.random() * 20
      enemiesRef.current.push({
        x: CANVAS_WIDTH + 60,
        y: 80 + Math.random() * (GROUND_Y - 160),
        vx: -(280 + Math.random() * 120),
        vy: (Math.random() - 0.5) * 80,
        size,
        fireTimer: 1.5 + Math.random(),
        hasFired: false,
      })
      nextSpawnRef.current = 1800 + Math.random() * 2200
    }

    // Track which player fireballs are consumed this frame
    const consumedFbIndices = new Set()

    enemiesRef.current = enemiesRef.current.filter(e => {
      e.x += e.vx * dt
      e.y += e.vy * dt
      if (e.y < 40 || e.y > GROUND_Y - 40) e.vy *= -1
      if (e.x < -120) return false

      if (!e.hasFired) {
        e.fireTimer -= dt
        if (e.fireTimer <= 0 && e.x < CANVAS_WIDTH + 20) {
          e.hasFired = true
          const dx = playerCx - e.x; const dy = playerCy - e.y
          const len = Math.sqrt(dx*dx+dy*dy)||1
          fireballsRef.current.push({ x: e.x - e.size*0.8, y: e.y - e.size*0.3, vx:(dx/len)*380, vy:(dy/len)*380, r:8 })
        }
      }

      // Hit by player fireball? Mark that fireball as consumed
      let killedByPlayer = false
      playerFireballsRef.current.forEach((fb, idx) => {
        if (consumedFbIndices.has(idx)) return
        const dx = fb.x - e.x; const dy = fb.y - e.y
        if (Math.sqrt(dx*dx+dy*dy) < fb.r + e.size*0.6) {
          killedByPlayer = true
          consumedFbIndices.add(idx)
        }
      })
      if (killedByPlayer) return false

      const dx = e.x - playerCx; const dy = e.y - playerCy
      if (Math.sqrt(dx*dx+dy*dy) < e.size*0.9) hitEnemy = true
      return true
    })

    // Remove consumed player fireballs
    playerFireballsRef.current = playerFireballsRef.current.filter((_, idx) => !consumedFbIndices.has(idx))

    // ── Enemy fireballs ───────────────────────────────────────────────────────
    fireballsRef.current = fireballsRef.current.filter(fb => {
      fb.x += fb.vx * dt; fb.y += fb.vy * dt
      if (fb.x < -20 || fb.x > CANVAS_WIDTH+20 || fb.y < -20 || fb.y > GROUND_Y+20) return false
      const dx = fb.x - playerCx; const dy = fb.y - playerCy
      if (Math.sqrt(dx*dx+dy*dy) < fb.r + next.width*0.4) { hitEnemy = true; return false }
      return true
    })

    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      drawFrame(ctx, {
        cubeState: next,
        levelData: LEVEL_DATA,
        scrollX: next.scrollX,
        canvasWidth: CANVAS_WIDTH,
        canvasHeight: CANVAS_HEIGHT,
        groundY: GROUND_Y,
        timestamp,
        enemies: enemiesRef.current,
        fireballs: fireballsRef.current,
        playerFireballs: playerFireballsRef.current,
        boa: boaRef.current,
      })
    }

    onProgressUpdate(progress)

    if (event === 'death' || hitEnemy) {
      cancelAnimationFrame(frameIdRef.current)
      frameIdRef.current = null
      isRunningRef.current = false
      AudioManager.stop()
      onDeath(progress)
      return
    }

    if (event === 'win') {
      cancelAnimationFrame(frameIdRef.current)
      frameIdRef.current = null
      isRunningRef.current = false
      AudioManager.stop()
      onWin()
      return
    }

    frameIdRef.current = requestAnimationFrame(loop)
  }

  // Register input event listeners
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.code === 'Space' && isRunningRef.current) {
        e.preventDefault()
        inputStateRef.current.spaceHeld = true
      }
      if (e.code === 'KeyF' && isRunningRef.current) {
        inputStateRef.current.firePressed = true
      }
    }

    function handleKeyUp(e) {
      if (e.code === 'Space') {
        inputStateRef.current.spaceHeld = false
      }
    }

    function handleMouseDown() {
      if (isRunningRef.current) inputStateRef.current.spaceHeld = true
    }

    function handleMouseUp() {
      inputStateRef.current.spaceHeld = false
    }

    function handleTouchStart() {
      if (isRunningRef.current) inputStateRef.current.spaceHeld = true
    }

    function handleTouchEnd() {
      inputStateRef.current.spaceHeld = false
    }

    const canvas = canvasRef.current

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    if (canvas) {
      canvas.addEventListener('mousedown', handleMouseDown)
      canvas.addEventListener('mouseup', handleMouseUp)
      canvas.addEventListener('touchstart', handleTouchStart)
      canvas.addEventListener('touchend', handleTouchEnd)
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      if (canvas) {
        canvas.removeEventListener('mousedown', handleMouseDown)
        canvas.removeEventListener('mouseup', handleMouseUp)
        canvas.removeEventListener('touchstart', handleTouchStart)
        canvas.removeEventListener('touchend', handleTouchEnd)
      }
    }
  }, [])

  // Cleanup on unmount — prevent double-loop in React StrictMode
  useEffect(() => {
    return () => {
      if (frameIdRef.current) {
        cancelAnimationFrame(frameIdRef.current)
      }
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      style={{ display: 'block' }}
    />
  )
})

export default GameCanvas
