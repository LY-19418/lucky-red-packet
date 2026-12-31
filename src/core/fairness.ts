import type { FairnessExperimentOptions, FairnessProgress, FairnessResult } from '@/types'
import { drawRedPackets } from './redPacket'
import { MAX_PACKET_COUNT } from '../utils/validation'

/** 每轮红包总金额固定为 100 元（10000 分），不影响位置概率，只保证参数合法 */
const ROUND_TOTAL_CENTS = 10_000
/** 单次实验轮数上限，避免误操作长时间占用线程 */
export const MAX_ROUNDS = 1_000_000

/**
 * 重复执行「二倍均值生成 → 洗牌 → 并列裁决」的真实模拟，
 * 统计每个领取位置成为手气最佳的次数。
 *
 * 该函数与 Worker 共用，方便在单元测试中直接验证公平性。
 */
export function runFairnessSimulation(
  options: FairnessExperimentOptions,
  onProgress?: (progress: FairnessProgress) => void,
): FairnessResult {
  const { rounds, count } = options

  if (!Number.isInteger(rounds) || rounds <= 0 || rounds > MAX_ROUNDS) {
    throw new RangeError(`模拟轮数必须是 1 ~ ${MAX_ROUNDS} 的整数，收到 ${rounds}`)
  }
  if (!Number.isInteger(count) || count <= 0 || count > MAX_PACKET_COUNT) {
    throw new RangeError(`每轮红包个数必须是 1 ~ ${MAX_PACKET_COUNT} 的整数，收到 ${count}`)
  }

  const wins = new Array<number>(count).fill(0)
  const reportStep = Math.max(1, Math.floor(rounds / 100))
  const startedAt = performance.now()

  for (let round = 1; round <= rounds; round++) {
    const { luckyIndex } = drawRedPackets(ROUND_TOTAL_CENTS, count)
    wins[luckyIndex] = (wins[luckyIndex] as number) + 1

    if (onProgress && round % reportStep === 0 && round < rounds) {
      onProgress({ completed: round, rounds })
    }
  }

  return {
    rounds,
    count,
    wins,
    elapsedMs: Math.round(performance.now() - startedAt),
  }
}
