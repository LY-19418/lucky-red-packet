import { describe, expect, it } from 'vitest'
import { doubleAverage } from '@/core/doubleAverage'
import { randomInt } from '@/utils/random'

describe('doubleAverage', () => {
  it('金额总和严格等于总金额，且每份至少 1 分', () => {
    const total = 10_000
    const count = 10
    const amounts = doubleAverage(total, count)

    expect(amounts).toHaveLength(count)
    expect(amounts.reduce((sum, amount) => sum + amount, 0)).toBe(total)
    for (const amount of amounts) {
      expect(Number.isInteger(amount)).toBe(true)
      expect(amount).toBeGreaterThanOrEqual(1)
    }
  })

  it('大量随机参数下仍然保持金额守恒', () => {
    for (let i = 0; i < 300; i++) {
      const count = randomInt(1, 200)
      const total = count + randomInt(0, 5_000_000)
      const amounts = doubleAverage(total, count)

      expect(amounts).toHaveLength(count)
      expect(amounts.reduce((sum, amount) => sum + amount, 0)).toBe(total)
      expect(Math.min(...amounts)).toBeGreaterThanOrEqual(1)
    }
  })

  it('边界：1 人独占全部金额', () => {
    expect(doubleAverage(1, 1)).toEqual([1])
    expect(doubleAverage(99_999, 1)).toEqual([99_999])
  })

  it('边界：总金额刚好等于人数时每人 1 分', () => {
    const amounts = doubleAverage(10, 10)
    expect(amounts).toEqual(new Array(10).fill(1))
  })

  it('边界：人数等于 2 时金额也守恒', () => {
    for (let i = 0; i < 100; i++) {
      const amounts = doubleAverage(101, 2)
      expect(amounts.reduce((sum, amount) => sum + amount, 0)).toBe(101)
      expect(Math.min(...amounts)).toBeGreaterThanOrEqual(1)
    }
  })

  it('大规模：1 亿分 / 1000 个红包金额守恒且无 0 分', () => {
    const amounts = doubleAverage(100_000_000, 1000)
    expect(amounts).toHaveLength(1000)
    expect(amounts.reduce((sum, amount) => sum + amount, 0)).toBe(100_000_000)
    expect(Math.min(...amounts)).toBeGreaterThanOrEqual(1)
  })

  it('非法参数抛出 RangeError', () => {
    expect(() => doubleAverage(0, 1)).toThrow(RangeError)
    expect(() => doubleAverage(-100, 1)).toThrow(RangeError)
    expect(() => doubleAverage(100, 0)).toThrow(RangeError)
    expect(() => doubleAverage(100, -1)).toThrow(RangeError)
    expect(() => doubleAverage(5, 6)).toThrow(RangeError)
    expect(() => doubleAverage(10.5, 2)).toThrow(RangeError)
    expect(() => doubleAverage(100, 1.5)).toThrow(RangeError)
  })
})
