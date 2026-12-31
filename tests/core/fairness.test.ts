import { describe, expect, it } from 'vitest'

import { runFairnessSimulation } from '@/core/fairness'

describe('runFairnessSimulation', () => {
  it('统计结果数量正确且总次数等于轮数', () => {
    const result = runFairnessSimulation({ rounds: 3_000, count: 5 })

    expect(result.rounds).toBe(3_000)
    expect(result.count).toBe(5)
    expect(result.wins).toHaveLength(5)
    expect(result.wins.reduce((sum, wins) => sum + wins, 0)).toBe(3_000)
    expect(result.elapsedMs).toBeGreaterThanOrEqual(0)
  })

  it('各位置成为手气最佳的概率接近 1/n（洗牌均匀性验证）', () => {
    const rounds = 20_000
    const count = 6
    const { wins } = runFairnessSimulation({ rounds, count })

    const expected = rounds / count
    for (const value of wins) {
      // 二项分布标准差约 sqrt(n·p·(1-p)) ≈ 53，允许 ±18% 的统计波动
      expect(Math.abs(value - expected)).toBeLessThan(expected * 0.18)
    }
  })

  it('进度回调会被触发且步进递增', () => {
    const steps: number[] = []
    runFairnessSimulation({ rounds: 5_000, count: 4 }, (progress) => {
      steps.push(progress.completed)
    })

    expect(steps.length).toBeGreaterThan(10)
    expect(steps[0]).toBe(50)
    for (let i = 1; i < steps.length; i++) {
      expect(steps[i] as number).toBeGreaterThan(steps[i - 1] as number)
    }
  })

  it('非法参数抛出 RangeError', () => {
    expect(() => runFairnessSimulation({ rounds: 0, count: 5 })).toThrow(RangeError)
    expect(() => runFairnessSimulation({ rounds: 1.5, count: 5 })).toThrow(RangeError)
    expect(() => runFairnessSimulation({ rounds: 2_000_000, count: 5 })).toThrow(RangeError)
    expect(() => runFairnessSimulation({ rounds: 100, count: 0 })).toThrow(RangeError)
    expect(() => runFairnessSimulation({ rounds: 100, count: 201 })).toThrow(RangeError)
  })
})
