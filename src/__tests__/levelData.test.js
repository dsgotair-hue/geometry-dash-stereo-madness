import { describe, it, expect } from 'vitest'
import { LEVEL_DATA, LEVEL_LENGTH_PX } from '../levelData.js'

describe('levelData', () => {
  it('LEVEL_DATA is a non-empty array', () => {
    expect(Array.isArray(LEVEL_DATA)).toBe(true)
    expect(LEVEL_DATA.length).toBeGreaterThan(0)
  })

  it('LEVEL_LENGTH_PX is a positive number', () => {
    expect(typeof LEVEL_LENGTH_PX).toBe('number')
    expect(LEVEL_LENGTH_PX).toBeGreaterThan(0)
  })

  it('LEVEL_LENGTH_PX equals 52500', () => {
    expect(LEVEL_LENGTH_PX).toBe(52500)
  })

  it('every entry has required fields: type, x, y, width, height', () => {
    for (const obj of LEVEL_DATA) {
      expect(obj).toHaveProperty('type')
      expect(obj).toHaveProperty('x')
      expect(obj).toHaveProperty('y')
      expect(obj).toHaveProperty('width')
      expect(obj).toHaveProperty('height')
    }
  })

  it('every entry has a valid type', () => {
    const validTypes = new Set(['spike', 'block', 'platform'])
    for (const obj of LEVEL_DATA) {
      expect(validTypes.has(obj.type)).toBe(true)
    }
  })

  it('every entry has numeric x, y, width, height', () => {
    for (const obj of LEVEL_DATA) {
      expect(typeof obj.x).toBe('number')
      expect(typeof obj.y).toBe('number')
      expect(typeof obj.width).toBe('number')
      expect(typeof obj.height).toBe('number')
    }
  })

  it('every entry has positive width and height', () => {
    for (const obj of LEVEL_DATA) {
      expect(obj.width).toBeGreaterThan(0)
      expect(obj.height).toBeGreaterThan(0)
    }
  })

  it('every entry x position is within level bounds', () => {
    for (const obj of LEVEL_DATA) {
      expect(obj.x).toBeGreaterThanOrEqual(0)
      expect(obj.x).toBeLessThan(LEVEL_LENGTH_PX)
    }
  })

  it('level contains at least one spike', () => {
    expect(LEVEL_DATA.some(o => o.type === 'spike')).toBe(true)
  })

  it('level contains at least one block', () => {
    expect(LEVEL_DATA.some(o => o.type === 'block')).toBe(true)
  })

  it('level contains at least one platform', () => {
    expect(LEVEL_DATA.some(o => o.type === 'platform')).toBe(true)
  })
})
