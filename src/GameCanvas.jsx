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
  const inputStateRef = useRef({ jumpRequested: false })
  const lastTimestampRef = useRef(null)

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
    inputStateRef.current.jumpRequested = false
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
      inputStateRef.current.jumpRequested,
      GROUND_Y
    )
    inputStateRef.current.jumpRequested = false
    cubeStateRef.current = next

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
      })
    }

    const progress = Math.max(0, Math.min(100, Math.round((next.scrollX / LEVEL_LENGTH_PX) * 100)))
    onProgressUpdate(progress)

    if (event === 'death') {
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
        inputStateRef.current.jumpRequested = true
      }
    }

    function handleMouseDown() {
      if (isRunningRef.current) {
        inputStateRef.current.jumpRequested = true
      }
    }

    function handleTouchStart() {
      if (isRunningRef.current) {
        inputStateRef.current.jumpRequested = true
      }
    }

    const canvas = canvasRef.current

    window.addEventListener('keydown', handleKeyDown)
    if (canvas) {
      canvas.addEventListener('mousedown', handleMouseDown)
      canvas.addEventListener('touchstart', handleTouchStart)
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      if (canvas) {
        canvas.removeEventListener('mousedown', handleMouseDown)
        canvas.removeEventListener('touchstart', handleTouchStart)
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
