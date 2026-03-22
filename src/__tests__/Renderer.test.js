import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  drawBackground,
  drawGround,
  drawCube,
  drawObstacle,
  drawPlatform,
  drawFrame,
} from '../Renderer.js'

/**
 * Creates a minimal mock of CanvasRenderingContext2D with vi.fn() stubs.
 */
function createMockCtx() {
  const gradient = {
    addColorStop: vi.fn(),
  }
  return {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    createLinearGradient: vi.fn(() => gradient),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
  }
}

describe('drawBackground', () => {
  it('calls createLinearGradient and fillRect', () => {
    const ctx = createMockCtx()
    drawBackground(ctx, 800, 600)
    expect(ctx.createLinearGradient).toHaveBeenCalledWith(0, 0, 0, 600)
    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, 800, 600)
  })

  it('does not throw for any canvas size', () => {
    const ctx = createMockCtx()
    expect(() => drawBackground(ctx, 1920, 1080)).not.toThrow()
    expect(() => drawBackground(ctx, 320, 240)).not.toThrow()
  })
})

describe('drawGround', () => {
  it('calls fillRect to draw the ground area', () => {
    const ctx = createMockCtx()
    drawGround(ctx, 0, 800, 600, 520)
    // Should fill the ground area below groundY
    expect(ctx.fillRect).toHaveBeenCalled()
    const calls = ctx.fillRect.mock.calls
    // At least one call should start at groundY
    const groundCall = calls.find(([x, y]) => y === 520)
    expect(groundCall).toBeDefined()
  })

  it('does not throw', () => {
    const ctx = createMockCtx()
    expect(() => drawGround(ctx, 100, 800, 600, 520)).not.toThrow()
  })
})

describe('drawCube', () => {
  it('calls save/restore for transform isolation', () => {
    const ctx = createMockCtx()
    const cubeState = { x: 100, y: 200, width: 40, height: 40, rotation: 0 }
    drawCube(ctx, cubeState)
    expect(ctx.save).toHaveBeenCalled()
    expect(ctx.restore).toHaveBeenCalled()
  })

  it('calls translate to cube center', () => {
    const ctx = createMockCtx()
    const cubeState = { x: 100, y: 200, width: 40, height: 40, rotation: 0 }
    drawCube(ctx, cubeState)
    // Center = (100 + 20, 200 + 20) = (120, 220)
    expect(ctx.translate).toHaveBeenCalledWith(120, 220)
  })

  it('calls rotate with rotation in radians', () => {
    const ctx = createMockCtx()
    const cubeState = { x: 0, y: 0, width: 40, height: 40, rotation: 90 }
    drawCube(ctx, cubeState)
    expect(ctx.rotate).toHaveBeenCalledWith((90 * Math.PI) / 180)
  })

  it('calls fillRect for the cube body', () => {
    const ctx = createMockCtx()
    const cubeState = { x: 0, y: 0, width: 40, height: 40, rotation: 0 }
    drawCube(ctx, cubeState)
    expect(ctx.fillRect).toHaveBeenCalled()
  })

  it('draws grid lines (beginPath called multiple times)', () => {
    const ctx = createMockCtx()
    const cubeState = { x: 0, y: 0, width: 40, height: 40, rotation: 0 }
    drawCube(ctx, cubeState)
    // 4 grid lines (2 vertical + 2 horizontal) + outer border via strokeRect
    expect(ctx.beginPath).toHaveBeenCalled()
    expect(ctx.stroke).toHaveBeenCalled()
  })

  it('does not throw for any rotation value', () => {
    const ctx = createMockCtx()
    expect(() => drawCube(ctx, { x: 50, y: 50, width: 40, height: 40, rotation: 270 })).not.toThrow()
    expect(() => drawCube(ctx, { x: 50, y: 50, width: 40, height: 40, rotation: 45 })).not.toThrow()
  })
})

describe('drawObstacle', () => {
  it('draws a spike as a triangle (beginPath + moveTo + lineTo + closePath + fill)', () => {
    const ctx = createMockCtx()
    const spike = { type: 'spike', x: 500, y: 480, width: 40, height: 40 }
    drawObstacle(ctx, spike, 0)
    expect(ctx.beginPath).toHaveBeenCalled()
    expect(ctx.moveTo).toHaveBeenCalled()
    expect(ctx.lineTo).toHaveBeenCalled()
    expect(ctx.closePath).toHaveBeenCalled()
    expect(ctx.fill).toHaveBeenCalled()
  })

  it('offsets spike by scrollX', () => {
    const ctx = createMockCtx()
    const spike = { type: 'spike', x: 500, y: 480, width: 40, height: 40 }
    drawObstacle(ctx, spike, 200)
    // screenX = 500 - 200 = 300; tip at (300 + 20, 480) = (320, 480)
    expect(ctx.moveTo).toHaveBeenCalledWith(320, 480)
  })

  it('draws a block as a rectangle', () => {
    const ctx = createMockCtx()
    const block = { type: 'block', x: 600, y: 480, width: 40, height: 40 }
    drawObstacle(ctx, block, 0)
    expect(ctx.fillRect).toHaveBeenCalledWith(600, 480, 40, 40)
  })

  it('offsets block by scrollX', () => {
    const ctx = createMockCtx()
    const block = { type: 'block', x: 600, y: 480, width: 40, height: 40 }
    drawObstacle(ctx, block, 100)
    expect(ctx.fillRect).toHaveBeenCalledWith(500, 480, 40, 40)
  })

  it('does not throw for spike or block', () => {
    const ctx = createMockCtx()
    expect(() => drawObstacle(ctx, { type: 'spike', x: 0, y: 0, width: 40, height: 40 }, 0)).not.toThrow()
    expect(() => drawObstacle(ctx, { type: 'block', x: 0, y: 0, width: 40, height: 40 }, 0)).not.toThrow()
  })
})

describe('drawPlatform', () => {
  it('calls fillRect with screen-space coordinates', () => {
    const ctx = createMockCtx()
    const platform = { type: 'platform', x: 400, y: 400, width: 120, height: 20 }
    drawPlatform(ctx, platform, 0)
    expect(ctx.fillRect).toHaveBeenCalledWith(400, 400, 120, 20)
  })

  it('offsets platform by scrollX', () => {
    const ctx = createMockCtx()
    const platform = { type: 'platform', x: 400, y: 400, width: 120, height: 20 }
    drawPlatform(ctx, platform, 150)
    expect(ctx.fillRect).toHaveBeenCalledWith(250, 400, 120, 20)
  })

  it('does not throw', () => {
    const ctx = createMockCtx()
    expect(() => drawPlatform(ctx, { type: 'platform', x: 0, y: 0, width: 100, height: 20 }, 0)).not.toThrow()
  })
})

describe('drawFrame', () => {
  const cubeState = { x: 160, y: 480, width: 40, height: 40, rotation: 0 }
  const levelData = [
    { type: 'spike', x: 800, y: 480, width: 40, height: 40 },
    { type: 'block', x: 1200, y: 480, width: 40, height: 40 },
    { type: 'platform', x: 600, y: 420, width: 120, height: 20 },
  ]

  it('calls createLinearGradient (background)', () => {
    const ctx = createMockCtx()
    drawFrame(ctx, { cubeState, levelData, scrollX: 0, canvasWidth: 800, canvasHeight: 600, groundY: 520 })
    expect(ctx.createLinearGradient).toHaveBeenCalled()
  })

  it('calls fillRect at least once for ground', () => {
    const ctx = createMockCtx()
    drawFrame(ctx, { cubeState, levelData, scrollX: 0, canvasWidth: 800, canvasHeight: 600, groundY: 520 })
    expect(ctx.fillRect).toHaveBeenCalled()
  })

  it('calls save/restore for cube transform', () => {
    const ctx = createMockCtx()
    drawFrame(ctx, { cubeState, levelData, scrollX: 0, canvasWidth: 800, canvasHeight: 600, groundY: 520 })
    expect(ctx.save).toHaveBeenCalled()
    expect(ctx.restore).toHaveBeenCalled()
  })

  it('draws spike triangle (beginPath called)', () => {
    const ctx = createMockCtx()
    drawFrame(ctx, { cubeState, levelData, scrollX: 0, canvasWidth: 800, canvasHeight: 600, groundY: 520 })
    expect(ctx.beginPath).toHaveBeenCalled()
    expect(ctx.fill).toHaveBeenCalled()
  })

  it('does not throw with empty levelData', () => {
    const ctx = createMockCtx()
    expect(() =>
      drawFrame(ctx, { cubeState, levelData: [], scrollX: 0, canvasWidth: 800, canvasHeight: 600, groundY: 520 })
    ).not.toThrow()
  })

  it('does not throw with scrollX offset', () => {
    const ctx = createMockCtx()
    expect(() =>
      drawFrame(ctx, { cubeState, levelData, scrollX: 5000, canvasWidth: 800, canvasHeight: 600, groundY: 520 })
    ).not.toThrow()
  })
})
