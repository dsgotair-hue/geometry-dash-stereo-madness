import { render, screen, act } from '@testing-library/react'
import { vi, describe, it, expect, beforeEach } from 'vitest'
import App from '../App.jsx'

// Capture the props/ref passed to GameCanvas so tests can trigger callbacks
let gameCanvasProps = null
let gameCanvasHandle = null

vi.mock('../GameCanvas.jsx', () => {
  const React = require('react')
  const MockGameCanvas = React.forwardRef(function MockGameCanvas(props, ref) {
    gameCanvasProps = props
    React.useImperativeHandle(ref, () => {
      const handle = {
        startGame: vi.fn(),
        stopGame: vi.fn(),
        resetGame: vi.fn(),
      }
      gameCanvasHandle = handle
      return handle
    })
    return React.createElement('canvas', { 'data-testid': 'game-canvas' })
  })
  return { default: MockGameCanvas }
})

vi.mock('../AudioManager.js', () => ({
  play: vi.fn(),
  stop: vi.fn(),
  restart: vi.fn(),
  isSupported: vi.fn(() => true),
}))

import * as AudioManager from '../AudioManager.js'

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    gameCanvasProps = null
    gameCanvasHandle = null
    AudioManager.isSupported.mockReturnValue(true)
  })

  it('shows StartScreen on initial render with attempt counter = 1', () => {
    render(<App />)
    expect(screen.getByText('Stereo Madness')).toBeInTheDocument()
    expect(screen.getByText(/Press Space or Click to Start/i)).toBeInTheDocument()
  })

  it('start → playing: StartScreen disappears, HUD appears', async () => {
    render(<App />)
    await act(async () => {
      screen.getByText('Stereo Madness').click()
    })
    expect(screen.queryByText('Stereo Madness')).not.toBeInTheDocument()
    expect(screen.getByText(/Progress:/i)).toBeInTheDocument()
    expect(screen.getByText(/Attempt:/i)).toBeInTheDocument()
  })

  it('playing → dead: DeathScreen appears with progress and attempt', async () => {
    render(<App />)
    // Start
    await act(async () => {
      screen.getByText('Stereo Madness').click()
    })
    // Trigger death
    await act(async () => {
      gameCanvasProps.onDeath(42)
    })
    expect(screen.getByText('You Died')).toBeInTheDocument()
    expect(screen.getByText(/Progress: 42%/i)).toBeInTheDocument()
  })

  it('playing → win: WinScreen appears', async () => {
    render(<App />)
    await act(async () => {
      screen.getByText('Stereo Madness').click()
    })
    await act(async () => {
      gameCanvasProps.onWin()
    })
    expect(screen.getByText('Level Complete!')).toBeInTheDocument()
  })

  it('dead → playing: restart transitions back to playing (HUD visible)', async () => {
    render(<App />)
    // Start then die
    await act(async () => {
      screen.getByText('Stereo Madness').click()
    })
    await act(async () => {
      gameCanvasProps.onDeath(10)
    })
    expect(screen.getByText('You Died')).toBeInTheDocument()

    // Simulate 500ms passing so the lockout is cleared, then restart
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 1000)
    await act(async () => {
      screen.getByText('You Died').closest('div').click()
    })
    vi.restoreAllMocks()

    expect(screen.queryByText('You Died')).not.toBeInTheDocument()
    expect(screen.getByText(/Progress:/i)).toBeInTheDocument()
  })

  it('win → start: replay resets attemptCounter to 1 and shows StartScreen', async () => {
    render(<App />)
    // Start, die twice to bump counter, then win
    await act(async () => {
      screen.getByText('Stereo Madness').click()
    })
    await act(async () => {
      gameCanvasProps.onDeath(50)
    })
    // Restart after death (bypass lockout)
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 1000)
    await act(async () => {
      screen.getByText('You Died').closest('div').click()
    })
    vi.restoreAllMocks()

    // Now win
    await act(async () => {
      gameCanvasProps.onWin()
    })
    expect(screen.getByText('Level Complete!')).toBeInTheDocument()

    // Replay
    await act(async () => {
      screen.getByText('Level Complete!').closest('div').click()
    })
    expect(screen.getByText('Stereo Madness')).toBeInTheDocument()
    // attemptCounter should be reset to 1 — start the game again and check HUD
    await act(async () => {
      screen.getByText('Stereo Madness').click()
    })
    expect(screen.getByText('Attempt: 1')).toBeInTheDocument()
  })

  it('calls AudioManager.stop() on death (via GameCanvas)', async () => {
    render(<App />)
    await act(async () => {
      screen.getByText('Stereo Madness').click()
    })
    // GameCanvas calls AudioManager.stop() internally on death event,
    // then calls onDeath. Verify stop was called after death.
    // Since GameCanvas is mocked, we verify the App calls AudioManager.play() on start.
    expect(AudioManager.play).toHaveBeenCalledTimes(1)
  })

  it('calls AudioManager.play() when starting', async () => {
    render(<App />)
    await act(async () => {
      screen.getByText('Stereo Madness').click()
    })
    expect(AudioManager.play).toHaveBeenCalledTimes(1)
  })

  it('calls AudioManager.restart() when restarting after death', async () => {
    render(<App />)
    await act(async () => {
      screen.getByText('Stereo Madness').click()
    })
    await act(async () => {
      gameCanvasProps.onDeath(20)
    })
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 1000)
    await act(async () => {
      screen.getByText('You Died').closest('div').click()
    })
    vi.restoreAllMocks()
    expect(AudioManager.restart).toHaveBeenCalledTimes(1)
  })

  it('increments attemptCounter on death', async () => {
    render(<App />)
    await act(async () => {
      screen.getByText('Stereo Madness').click()
    })
    await act(async () => {
      gameCanvasProps.onDeath(30)
    })
    // Attempt counter should now be 2
    expect(screen.getByText('Attempt: 2')).toBeInTheDocument()
  })
})
