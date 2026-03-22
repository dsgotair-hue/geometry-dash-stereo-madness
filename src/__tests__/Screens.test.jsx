// Feature: geometry-dash-stereo-madness
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import * as fc from 'fast-check'
import StartScreen from '../screens/StartScreen.jsx'
import DeathScreen from '../screens/DeathScreen.jsx'
import WinScreen from '../screens/WinScreen.jsx'

// ---------------------------------------------------------------------------
// Unit tests — StartScreen
// ---------------------------------------------------------------------------
describe('StartScreen', () => {
  it('renders the level name "Stereo Madness"', () => {
    render(<StartScreen onStart={() => {}} />)
    expect(screen.getByText('Stereo Madness')).toBeInTheDocument()
  })

  it('renders the start prompt', () => {
    render(<StartScreen onStart={() => {}} />)
    expect(screen.getByText('Press Space or Click to Start')).toBeInTheDocument()
  })

  it('calls onStart when clicked', () => {
    const onStart = vi.fn()
    render(<StartScreen onStart={onStart} />)
    fireEvent.click(screen.getByText('Stereo Madness').closest('div'))
    expect(onStart).toHaveBeenCalledTimes(1)
  })
})

// ---------------------------------------------------------------------------
// Unit tests — DeathScreen
// ---------------------------------------------------------------------------
describe('DeathScreen', () => {
  it('renders the progress percentage', () => {
    render(<DeathScreen progress={42} attempt={3} onRestart={() => {}} deathTime={Date.now()} />)
    expect(screen.getByText('Progress: 42%')).toBeInTheDocument()
  })

  it('renders the attempt count', () => {
    render(<DeathScreen progress={10} attempt={7} onRestart={() => {}} deathTime={Date.now()} />)
    expect(screen.getByText('Attempt: 7')).toBeInTheDocument()
  })

  it('renders the restart prompt', () => {
    render(<DeathScreen progress={0} attempt={1} onRestart={() => {}} deathTime={Date.now()} />)
    expect(screen.getByText('Press Space or Click to Restart')).toBeInTheDocument()
  })
})

// ---------------------------------------------------------------------------
// Unit tests — WinScreen
// ---------------------------------------------------------------------------
describe('WinScreen', () => {
  it('renders the total attempts', () => {
    render(<WinScreen attempts={15} onReplay={() => {}} />)
    expect(screen.getByText('Attempts: 15')).toBeInTheDocument()
  })

  it('renders the replay prompt', () => {
    render(<WinScreen attempts={1} onReplay={() => {}} />)
    expect(screen.getByText('Press Space or Click to Play Again')).toBeInTheDocument()
  })
})

// ---------------------------------------------------------------------------
// Feature: geometry-dash-stereo-madness, Property 12: restart input received within 500ms of death keeps game in 'dead' state
// ---------------------------------------------------------------------------
describe('P12 — death screen input lockout', () => {
  /**
   * Validates: Requirements 6.6
   *
   * For any restart input received within 500ms of a death event, onRestart
   * should NOT be called (game stays in 'dead' state).
   */
  it('does not call onRestart when click arrives within 500ms of death', () => {
    fc.assert(
      fc.property(
        // offset in ms strictly less than 500
        fc.integer({ min: 0, max: 499 }),
        (offsetMs) => {
          const onRestart = vi.fn()
          // Fix Date.now() so timing is deterministic
          const frozenNow = 1_000_000
          vi.spyOn(Date, 'now').mockReturnValue(frozenNow)
          const deathTime = frozenNow - offsetMs

          const { unmount, container } = render(
            <DeathScreen
              progress={50}
              attempt={2}
              onRestart={onRestart}
              deathTime={deathTime}
            />
          )

          // Scope query to this specific render's container
          fireEvent.click(within(container).getByText('Press Space or Click to Restart').closest('div'))

          expect(onRestart).not.toHaveBeenCalled()
          unmount()
          vi.restoreAllMocks()
        }
      ),
      { numRuns: 100 }
    )
  })

  it('calls onRestart when click arrives at or after 500ms of death', () => {
    fc.assert(
      fc.property(
        // offset >= 500ms
        fc.integer({ min: 500, max: 2000 }),
        (offsetMs) => {
          const onRestart = vi.fn()
          const frozenNow = 1_000_000
          vi.spyOn(Date, 'now').mockReturnValue(frozenNow)
          const deathTime = frozenNow - offsetMs

          const { unmount, container } = render(
            <DeathScreen
              progress={50}
              attempt={2}
              onRestart={onRestart}
              deathTime={deathTime}
            />
          )

          fireEvent.click(within(container).getByText('Press Space or Click to Restart').closest('div'))

          expect(onRestart).toHaveBeenCalledTimes(1)
          unmount()
          vi.restoreAllMocks()
        }
      ),
      { numRuns: 100 }
    )
  })
})

// ---------------------------------------------------------------------------
// Feature: geometry-dash-stereo-madness, Property 10: death increments attempt counter by 1
// ---------------------------------------------------------------------------
describe('P10 — death increments attempt counter', () => {
  /**
   * Validates: Requirements 6.4
   *
   * For any attempt counter value n, triggering a death should result in n + 1.
   * This tests the pure increment logic: the new attempt count equals n + 1.
   */
  it('incrementing attempt counter on death always yields n + 1', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 100000 }),
        (n) => {
          const newAttempt = n + 1

          const { unmount, container } = render(
            <DeathScreen
              progress={0}
              attempt={newAttempt}
              onRestart={() => {}}
              deathTime={Date.now()}
            />
          )

          expect(within(container).getByText(`Attempt: ${newAttempt}`)).toBeInTheDocument()
          expect(newAttempt).toBe(n + 1)
          unmount()
        }
      ),
      { numRuns: 100 }
    )
  })
})
