/**
 * 安全随机整数。
 *
 * 随机源来自 Web Crypto API（crypto.getRandomValues），并使用拒绝采样消除
 * 取模偏差，保证 [min, max] 内每个整数被取到的概率完全相同。
 */
const UINT32_RANGE = 0x1_0000_0000 // 2^32

function getCrypto(): Crypto {
  const source = globalThis.crypto
  if (!source || typeof source.getRandomValues !== 'function') {
    throw new Error('当前环境不支持 Web Crypto API，无法生成安全随机数')
  }
  return source
}

/**
 * 生成 [min, max] 闭区间内的安全随机整数。
 * @throws RangeError 参数不是整数、min > max 或区间超过 2^32
 */
export function randomInt(min: number, max: number): number {
  if (!Number.isInteger(min) || !Number.isInteger(max)) {
    throw new RangeError(`randomInt 只接受整数，收到 min=${min}, max=${max}`)
  }
  if (min > max) {
    throw new RangeError(`randomInt 区间非法：min=${min} > max=${max}`)
  }

  const range = max - min + 1
  if (range > UINT32_RANGE) {
    throw new RangeError(`randomInt 区间过大（${range}），超过 2^32`)
  }

  // 拒绝采样：只接受 [0, limit) 内的值，使 value % range 保持均匀
  const limit = Math.floor(UINT32_RANGE / range) * range
  const buffer = new Uint32Array(1)
  let value = 0

  do {
    getCrypto().getRandomValues(buffer)
    value = buffer[0] as number
  } while (value >= limit)

  return min + (value % range)
}
