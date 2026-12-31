import { randomInt } from './random'

/**
 * 生成每个人抢到红包的时间戳（毫秒），用于结果列表展示。
 *
 * 以点击「开始抢红包」的时刻为起点，按领取顺序依次递增；总时长随机落在
 * 1.5 ~ 4.5 秒内，间隔由安全随机数决定，符合群红包被逐步抢完的节奏。
 * 该时间只用于展示领取先后，不参与金额计算。
 */
export function buildGrabTimes(startedAt: number, count: number): number[] {
  if (!Number.isInteger(count) || count <= 0) {
    throw new RangeError(`抢红包人数必须为正整数，收到 ${count}`)
  }
  if (!Number.isFinite(startedAt)) {
    throw new RangeError('开始时间无效')
  }

  const span = 1_500 + randomInt(0, 3_000)
  const weights: number[] = []
  let totalWeight = 0

  for (let i = 0; i < count; i++) {
    const weight = randomInt(50, 150)
    weights.push(weight)
    totalWeight += weight
  }

  const times: number[] = []
  let elapsed = 0

  for (const weight of weights) {
    elapsed += weight
    // 四舍五入可能导致同一毫秒，强制递增保证顺序稳定可见
    const previous = times[times.length - 1]
    const timestamp = startedAt + Math.round((elapsed / totalWeight) * span)
    times.push(previous === undefined ? timestamp : Math.max(previous + 1, timestamp))
  }

  return times
}
