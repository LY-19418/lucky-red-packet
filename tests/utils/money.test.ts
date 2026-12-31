import { describe, expect, it } from 'vitest'

import { formatCents, parseYuanToCents } from '@/utils/money'

describe('parseYuanToCents', () => {
  it('把元解析成整数分，避免浮点误差', () => {
    expect(parseYuanToCents('100')).toBe(10_000)
    expect(parseYuanToCents('0.29')).toBe(29)
    expect(parseYuanToCents('88.88')).toBe(8888)
    expect(parseYuanToCents('0.1')).toBe(10)
    expect(parseYuanToCents(' 12.5 ')).toBe(1250)
    expect(parseYuanToCents('0.01')).toBe(1)
  })

  it('拒绝非法输入', () => {
    expect(parseYuanToCents('')).toBeNull()
    expect(parseYuanToCents('abc')).toBeNull()
    expect(parseYuanToCents('1.234')).toBeNull()
    expect(parseYuanToCents('-5')).toBeNull()
    expect(parseYuanToCents('1e3')).toBeNull()
    expect(parseYuanToCents('.5')).toBeNull()
    expect(parseYuanToCents('1.')).toBeNull()
  })
})

describe('formatCents', () => {
  it('格式化为两位小数', () => {
    expect(formatCents(1234)).toBe('12.34')
    expect(formatCents(1)).toBe('0.01')
    expect(formatCents(0)).toBe('0.00')
    expect(formatCents(100_000_000)).toBe('1000000.00')
  })
})
