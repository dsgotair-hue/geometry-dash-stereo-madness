// Feature: geometry-dash-stereo-madness
// Tests for input handler behavior (Space keydown, mousedown, touchstart)
import { describe, it, expect, vi, beforeEach } from 'vitest'

/**
 * The input handler logic extracted for direct testing.
 * This mirrors the logic in GameCanvas.jsx without needing to mount the full component.
 */
function createInputHandlers(isRunningRef, inputStateRef) {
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

  return { handleKeyDown, handleMouseDown, handleTouchStart }
}

describe('Input handler — jumpRequested flag', () => {
  let isRunningRef
  let inputStateRef

  beforeEach(() => {
    isRunningRef = { current: true }
    inputStateRef = { current: { jumpRequested: false } }
  })

  it('Space keydown sets jumpRequested to true during active gameplay', () => {
    const { handleKeyDown } = createInputHandlers(isRunningRef, inputStateRef)
    const event = { code: 'Space', preventDefault: vi.fn() }
    handleKeyDown(event)
    expect(inputStateRef.current.jumpRequested).toBe(true)
  })

  it('mousedown sets jumpRequested to true during active gameplay', () => {
    const { handleMouseDown } = createInputHandlers(isRunningRef, inputStateRef)
    handleMouseDown()
    expect(inputStateRef.current.jumpRequested).toBe(true)
  })

  it('touchstart sets jumpRequested to true during active gameplay', () => {
    const { handleTouchStart } = createInputHandlers(isRunningRef, inputStateRef)
    handleTouchStart()
    expect(inputStateRef.current.jumpRequested).toBe(true)
  })

  it('Space keydown calls preventDefault during active gameplay', () => {
    const { handleKeyDown } = createInputHandlers(isRunningRef, inputStateRef)
    const event = { code: 'Space', preventDefault: vi.fn() }
    handleKeyDown(event)
    expect(event.preventDefault).toHaveBeenCalledOnce()
  })

  it('Space keydown does NOT set jumpRequested when game is not running', () => {
    isRunningRef.current = false
    const { handleKeyDown } = createInputHandlers(isRunningRef, inputStateRef)
    const event = { code: 'Space', preventDefault: vi.fn() }
    handleKeyDown(event)
    expect(inputStateRef.current.jumpRequested).toBe(false)
  })

  it('Space keydown does NOT call preventDefault when game is not running', () => {
    isRunningRef.current = false
    const { handleKeyDown } = createInputHandlers(isRunningRef, inputStateRef)
    const event = { code: 'Space', preventDefault: vi.fn() }
    handleKeyDown(event)
    expect(event.preventDefault).not.toHaveBeenCalled()
  })

  it('non-Space keydown does NOT set jumpRequested', () => {
    const { handleKeyDown } = createInputHandlers(isRunningRef, inputStateRef)
    const event = { code: 'ArrowUp', preventDefault: vi.fn() }
    handleKeyDown(event)
    expect(inputStateRef.current.jumpRequested).toBe(false)
  })

  it('multiple simultaneous inputs collapse to one flag (boolean true)', () => {
    const { handleKeyDown, handleMouseDown, handleTouchStart } = createInputHandlers(isRunningRef, inputStateRef)
    const event = { code: 'Space', preventDefault: vi.fn() }

    // Fire all three simultaneously
    handleKeyDown(event)
    handleMouseDown()
    handleTouchStart()

    // Flag is still just a boolean true — not incremented
    expect(inputStateRef.current.jumpRequested).toBe(true)
    expect(typeof inputStateRef.current.jumpRequested).toBe('boolean')
  })

  it('mousedown does NOT set jumpRequested when game is not running', () => {
    isRunningRef.current = false
    const { handleMouseDown } = createInputHandlers(isRunningRef, inputStateRef)
    handleMouseDown()
    expect(inputStateRef.current.jumpRequested).toBe(false)
  })

  it('touchstart does NOT set jumpRequested when game is not running', () => {
    isRunningRef.current = false
    const { handleTouchStart } = createInputHandlers(isRunningRef, inputStateRef)
    handleTouchStart()
    expect(inputStateRef.current.jumpRequested).toBe(false)
  })
})
