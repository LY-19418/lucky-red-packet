import type { RedPacketSettings } from '@/types'
import { formatCents, parseYuanToCents } from './money'

/** 单个红包上限：10 万元（分） */
export const MAX_TOTAL_CENTS = 10_000_000
/** 红包个数上限，避免一次渲染过多卡片 */
export const MAX_PACKET_COUNT = 200

export type SettingsValidation =
  | { ok: true; value: RedPacketSettings }
  | { ok: false; message: string }

/**
 * 校验用户输入并转换为内部使用的整数分参数。
 * 校验顺序与提示文案保持一致，方便直接展示。
 */
export function validateRedPacketInput(totalText: string, countText: string): SettingsValidation {
  const amountText = totalText.trim()
  const countRaw = countText.trim()

  if (!amountText) {
    return { ok: false, message: '请输入红包总金额' }
  }

  const total = parseYuanToCents(amountText)
  if (total === null) {
    return { ok: false, message: '金额格式不正确，最多两位小数，例如 88.88' }
  }
  if (total <= 0) {
    return { ok: false, message: '红包总金额必须大于 0 元' }
  }
  if (total > MAX_TOTAL_CENTS) {
    return { ok: false, message: `红包总金额不能超过 ${formatCents(MAX_TOTAL_CENTS)} 元` }
  }

  if (!countRaw) {
    return { ok: false, message: '请输入红包个数' }
  }
  if (!/^\d+$/.test(countRaw)) {
    return { ok: false, message: '红包个数必须是正整数' }
  }

  const count = Number(countRaw)
  if (count <= 0) {
    return { ok: false, message: '红包个数必须大于 0' }
  }
  if (count > MAX_PACKET_COUNT) {
    return { ok: false, message: `红包个数最多 ${MAX_PACKET_COUNT} 个` }
  }
  if (total < count) {
    return { ok: false, message: `总金额至少需要 ${formatCents(count)} 元，才能保证每个红包不少于 1 分` }
  }

  return { ok: true, value: { total, count } }
}
