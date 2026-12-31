import { describe, expect, it } from 'vitest'

import { drawRedPackets } from '@/core/redPacket'

describe('drawRedPackets', () => {
  it('开奖结果金额守恒且手气最佳指向最大金额', () => {
    for (let i = 0; i < 200; i++) {
      const total = 5_000
      const count = 10
      const { amounts, luckyIndex } = drawRedPackets(total, count)

      expect(amounts).toHaveLength(count)
      expect(amounts.reduce((sum, amount) => sum + amount, 0)).toBe(total)
      expect(amounts[luckyIndex]).toBe(Math.max(...amounts))
    }
  })

  it('领取顺序被打乱：首位金额不是恒定的均值水平', () => {
    const firstAmounts = new Set<number>()
    for (let i = 0; i < 100; i++) {
      firstAmounts.add(drawRedPackets(10_000, 10).amounts[0] as number)
    }
    // 未洗牌时首位金额会有 1000 分附近的强峰值且取值极少
    expect(firstAmounts.size).toBeGreaterThan(20)
  })

  it('非法参数会抛错', () => {
    expect(() => drawRedPackets(0, 1)).toThrow(RangeError)
    expect(() => drawRedPackets(10, 0)).toThrow(RangeError)
  })
})
