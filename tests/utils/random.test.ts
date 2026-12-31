import { describe, expect, it } from 'vitest'
import { randomInt } from '@/utils/random'

describe('randomInt', () => {
  it('结果始终落在 [min, max] 闭区间内', () => {
    const seen = new Set<number>()
    for (let i = 0; i < 5000; i++) {
      const value = randomInt(1, 6)
      expect(Number.isInteger(value)).toBe(true)
      expect(value).toBeGreaterThanOrEqual(1)
      expect(value).toBeLessThanOrEqual(6)
      seen.add(value)
    }
    expect([...seen].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('min === max 时返回该值', () => {
    for (let i = 0; i < 50; i++) {
      expect(randomInt(7, 7)).toBe(7)
    }
  })

  it('支持负数区间', () => {
    const seen = new Set<number>()
    for (let i = 0; i < 2000; i++) {
      const value = randomInt(-3, 3)
      expect(value).toBeGreaterThanOrEqual(-3)
      expect(value).toBeLessThanOrEqual(3)
      seen.add(value)
    }
    expect([...seen].sort((a, b) => a - b)).toEqual([-3, -2, -1, 0, 1, 2, 3])
  })

  it('分布均匀：6 个取值的频次偏差小于 5%', () => {
    const samples = 60_000
    const counts = new Array<number>(6).fill(0)
    for (let i = 0; i < samples; i++) {
      const index = randomInt(1, 6) - 1
      counts[index] = (counts[index] ?? 0) + 1
    }
    const expected = samples / 6
    for (const count of counts) {
      expect(Math.abs(count - expected)).toBeLessThan(expected * 0.05)
    }
  })

  it('支持接近 2^32 的区间', () => {
    const max = 2 ** 32 - 1
    for (let i = 0; i < 200; i++) {
      const value = randomInt(0, max)
      expect(Number.isInteger(value)).toBe(true)
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThanOrEqual(max)
    }
  })

  it('非法参数抛出 RangeError', () => {
    expect(() => randomInt(5, 1)).toThrow(RangeError)
    expect(() => randomInt(1.5, 3)).toThrow(RangeError)
    expect(() => randomInt(0, 10.2)).toThrow(RangeError)
    expect(() => randomInt(0, 2 ** 32)).toThrow(RangeError)
  })
})
