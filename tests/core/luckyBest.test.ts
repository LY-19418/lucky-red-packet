import { describe, expect, it } from 'vitest'

import { findLuckyBest } from '@/core/luckyBest'

describe('findLuckyBest', () => {
  it('返回唯一最大值的下标', () => {
    expect(findLuckyBest([100, 350, 200])).toBe(1)
    expect(findLuckyBest([900, 100, 100])).toBe(0)
    expect(findLuckyBest([1])).toBe(0)
    expect(findLuckyBest([-5, -1, -9])).toBe(1)
  })

  it('并列最高时随机裁决，且只会命中并列者', () => {
    const counts = new Map<number, number>()
    const rounds = 20_000

    for (let i = 0; i < rounds; i++) {
      const index = findLuckyBest([10, 30, 5, 30, 30])
      expect([1, 3, 4]).toContain(index)
      counts.set(index, (counts.get(index) ?? 0) + 1)
    }

    expect(counts.size).toBe(3)
    const expected = rounds / 3
    for (const count of counts.values()) {
      expect(Math.abs(count - expected)).toBeLessThan(expected * 0.08)
    }
  })

  it('金额全相同时退回均匀随机选一人', () => {
    const counts = new Map<number, number>()
    for (let i = 0; i < 3000; i++) {
      const index = findLuckyBest([5, 5])
      counts.set(index, (counts.get(index) ?? 0) + 1)
    }
    expect(counts.size).toBe(2)
  })

  it('空数组抛出 RangeError', () => {
    expect(() => findLuckyBest([])).toThrow(RangeError)
  })
})
