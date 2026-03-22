// Feature: geometry-dash-stereo-madness
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import * as fc from 'fast-check'
import HUD from '../HUD.jsx'
import { LEVEL_LENGTH_PX } from '../levelData.js'

// Feature: geometry-dash-stereo-madness, Property 13: displayed progress equals Math.round((scrollX / LEVEL_LENGTH_PX) * 100) clamped to [0, 100]
describe('P13 — progress calculation', () => {
  /**
   * Validates: Requirements 8.1
   *
   * For any scrollX value, the HUD should display the progress value that equals
   * Math.round((scrollX / LEVEL_LENGTH_PX) * 100) clamped to [0, 100].
   * The parent (App/GameCanvas) is responsible for computing and clamping the value
   * before passing it as a prop; this test verifies the HUD renders whatever integer
   * it receives faithfully.
   */
  it('renders the correct progress value passed as prop', () => {
    fc.assert(
      fc.property(
        // Generate scrollX values including out-of-range ones
        fc.integer({ min: -1000, max: LEVEL_LENGTH_PX + 1000 }),
        (scrollX) => {
          const raw = Math.round((scrollX / LEVEL_LENGTH_PX) * 100)
          const progress = Math.max(0, Math.min(100, raw))

          const { unmount } = render(<HUD progress={progress} attempt={1} />)
          expect(screen.getByText(`Progress: ${progress}%`)).toBeInTheDocument()
          unmount()
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Feature: geometry-dash-stereo-madness, Property 11: HUD renders the exact attempt counter value passed as prop
describe('P11 — attempt counter display', () => {
  /**
   * Validates: Requirements 8.2
   *
   * For any attempt counter value, the HUD should display that exact value.
   */
  it('renders the exact attempt counter value passed as prop', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10000 }),
        (attempt) => {
          const { unmount } = render(<HUD progress={0} attempt={attempt} />)
          expect(screen.getByText(`Attempt: ${attempt}`)).toBeInTheDocument()
          unmount()
        }
      ),
      { numRuns: 100 }
    )
  })
})
