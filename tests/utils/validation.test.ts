import { describe, expect, it } from 'vitest'

import { MAX_PACKET_COUNT, validateRedPacketInput } from '@/utils/validation'

describe('validateRedPacketInput', () => {
  it('合法输入返回整数分参数', () => {
    expect(validateRedPacketInput('100', '10')).toEqual({
      ok: true,
      value: { total: 10_000, count: 10 },
    })
    expect(validateRedPacketInput('0.10', '10')).toEqual({
      ok: true,
      value: { total: 10, count: 10 },
    })
  })

  it('校验空值与格式', () => {
    expect(validateRedPacketInput('', '10')).toMatchObject({ ok: false })
    expect(validateRedPacketInput('100', '')).toMatchObject({ ok: false })
    expect(validateRedPacketInput('1.234', '10')).toMatchObject({ ok: false })
    expect(validateRedPacketInput('100', '2.5')).toMatchObject({ ok: false })
    expect(validateRedPacketInput('100', 'abc')).toMatchObject({ ok: false })
  })

  it('校验金额与个数范围', () => {
    expect(validateRedPacketInput('0', '1')).toMatchObject({ ok: false })
    expect(validateRedPacketInput('100', '0')).toMatchObject({ ok: false })
    expect(validateRedPacketInput('100', String(MAX_PACKET_COUNT + 1))).toMatchObject({ ok: false })
    expect(validateRedPacketInput('200000', '1')).toMatchObject({ ok: false })
  })

  it('保证每个红包至少 1 分', () => {
    expect(validateRedPacketInput('0.05', '5')).toMatchObject({ ok: true })
    expect(validateRedPacketInput('0.04', '5')).toMatchObject({ ok: false })
  })
})
