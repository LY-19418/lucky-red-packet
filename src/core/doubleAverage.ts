import { randomInt } from '../utils/random'

/**
 * 二倍均值算法（金额单位：分）。
 *
 * 每次分配时以「剩余金额 / 剩余人数 × 2」为上界，在 [1, max] 内取随机金额，
 * 并为后面每个人预留 1 分保底，最后一人直接拿走剩余金额。
 * 返回的金额尚未洗牌，领取顺序请另行调用 shuffle 处理。
 *
 * @param total 总金额（分），必须是正整数
 * @param count 红包个数，必须是正整数且 total >= count
 * @returns 按生成顺序排列的金额数组（分），总和严格等于 total
 */
export function doubleAverage(total: number, count: number): number[] {
  if (!Number.isInteger(total) || total <= 0) {
    throw new RangeError(`红包总金额必须为正整数分，收到 ${total}`)
  }
  if (!Number.isInteger(count) || count <= 0) {
    throw new RangeError(`红包个数必须为正整数，收到 ${count}`)
  }
  if (total < count) {
    throw new RangeError(`总金额 ${total} 分不足以让 ${count} 个红包各分到 1 分`)
  }

  const amounts: number[] = []
  let remaining = total

  for (let people = count; people > 0; people--) {
    if (people === 1) {
      // 最后一人拿走剩余金额，保证金额守恒
      amounts.push(remaining)
      break
    }

    // 上界：剩余均值 * 2，且必须给后面每人留 1 分
    const averageLimit = Math.floor((remaining * 2) / people)
    const reserveLimit = remaining - (people - 1)
    const max = Math.min(averageLimit, reserveLimit)
    const amount = randomInt(1, max)

    amounts.push(amount)
    remaining -= amount
  }

  return amounts
}
