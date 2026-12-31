import type { SimulationOutcome } from '@/types'
import { doubleAverage } from './doubleAverage'
import { findLuckyBest } from './luckyBest'
import { shuffle } from './shuffle'

/**
 * 完整的一次开奖流程：二倍均值生成 → Fisher-Yates 洗牌 → 裁决手气最佳。
 *
 * 洗牌只在生成阶段执行一次并把顺序固定下来，确保「先抢后抢」与金额无关；
 * 领取时按下标依次揭晓，不会重复分配同一份红包。
 *
 * @param total 红包总金额（分）
 * @param count 红包个数
 */
export function drawRedPackets(total: number, count: number): SimulationOutcome {
  const generated = doubleAverage(total, count)
  const amounts = shuffle(generated)

  return {
    amounts,
    luckyIndex: findLuckyBest(amounts),
  }
}
