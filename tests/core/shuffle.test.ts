import { describe, expect, it } from 'vitest'

import { shuffle } from '@/core/shuffle'

describe('shuffle', () => {
  it('不修改原数组，返回新数组', () => {
    const source = [1, 2, 3, 4, 5]
    const copy = [...source]
    const result = shuffle(source)

    expect(source).toEqual(copy)
    expect(result).not.toBe(source)
    expect([...result].sort((a, b) => a - b)).toEqual(copy)
  })

  it('空数组与单元素数组', () => {
    expect(shuffle([])).toEqual([])
    expect(shuffle(['only'])).toEqual(['only'])
  })

  it('每个元素落在各个位置的概率接近 1/n', () => {
    const rounds = 20_000
    const size = 5
    const positions = new Array<number>(size).fill(0)

    for (let i = 0; i < rounds; i++) {
      const result = shuffle([0, 1, 2, 3, 4])
      positions[result.indexOf(0)] += 1
    }

    const expected = rounds / size
    for (const count of positions) {
      expect(Math.abs(count - expected)).toBeLessThan(expected * 0.08)
    }
  })

  it('4 个元素的所有排列均匀出现', () => {
    const rounds = 48_000
    const buckets = new Map<string, number>()

    for (let i = 0; i < rounds; i++) {
      const key = shuffle([0, 1, 2, 3]).join('')
      buckets.set(key, (buckets.get(key) ?? 0) + 1)
    }

    expect(buckets.size).toBe(24)
    const expected = rounds / 24
    for (const count of buckets.values()) {
      expect(Math.abs(count - expected)).toBeLessThan(expected * 0.15)
    }
  })
})
