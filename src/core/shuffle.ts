import { randomInt } from '../utils/random'

/**
 * Fisher-Yates 均匀洗牌。
 *
 * 从尾向前遍历，每次在 [0, i] 中取一个均匀随机下标与之交换，
 * 每个排列出现的概率都是 1/n!，不会像 sort(() => Math.random() - 0.5) 那样产生偏差。
 * 返回新数组，不修改入参数组。
 */
export function shuffle<T>(array: readonly T[]): T[] {
  const result = array.slice()

  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(0, i)
    const temp = result[i] as T
    result[i] = result[j] as T
    result[j] = temp
  }

  return result
}
