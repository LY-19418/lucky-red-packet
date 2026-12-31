import { randomInt } from '../utils/random'

/**
 * 查找手气最佳（金额最大者）的领取顺序下标。
 *
 * 若存在多个并列最高金额，使用安全随机数从并列者中均匀抽取一人，
 * 保证并列情况下的裁决也是公平的。
 *
 * @param amounts 按领取顺序排列的金额（分）
 * @returns 手气最佳所在下标（0 起）
 */
export function findLuckyBest(amounts: readonly number[]): number {
  if (amounts.length === 0) {
    throw new RangeError('红包金额列表为空，无法计算手气最佳')
  }

  let maxAmount = amounts[0] as number
  for (let i = 1; i < amounts.length; i++) {
    const amount = amounts[i] as number
    if (amount > maxAmount) {
      maxAmount = amount
    }
  }

  const candidates: number[] = []
  for (let i = 0; i < amounts.length; i++) {
    if (amounts[i] === maxAmount) {
      candidates.push(i)
    }
  }

  if (candidates.length === 1) {
    return candidates[0] as number
  }

  return candidates[randomInt(0, candidates.length - 1)] as number
}
