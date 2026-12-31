/**
 * 金额工具：对外展示用「元」，内部计算全部使用「分」。
 * 解析采用字符串拆分而不是 Number(input) * 100，避免 0.29 之类的浮点误差。
 */

const YUAN_PATTERN = /^\d+(?:\.\d{1,2})?$/

/**
 * 把用户输入的元金额解析成整数分。
 * @returns 合法时返回整数分，非法输入返回 null
 */
export function parseYuanToCents(input: string): number | null {
  const text = input.trim()
  if (!YUAN_PATTERN.test(text)) {
    return null
  }

  const [yuanPart = '0', fractionPart = ''] = text.split('.')
  const cents = Number(yuanPart) * 100 + Number(fractionPart.padEnd(2, '0'))

  return Number.isSafeInteger(cents) ? cents : null
}

/** 把整数分格式化为最多两位小数的元字符串，例如 1234 → "12.34" */
export function formatCents(cents: number): string {
  const rounded = Math.round(cents)
  const sign = rounded < 0 ? '-' : ''
  const abs = Math.abs(rounded)
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`
}
