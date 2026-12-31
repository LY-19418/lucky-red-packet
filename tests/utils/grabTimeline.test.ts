import { describe, expect, it } from 'vitest'

import { buildGrabTimes } from '@/utils/grabTimeline'
import { formatGrabTime } from '@/utils/time'

describe('buildGrabTimes', () => {
  it('时间戳数量与人数一致，且严格递增', () => {
    const startedAt = 1_700_000_000_000
    const times = buildGrabTimes(startedAt, 200)

    expect(times).toHaveLength(200)
    for (let i = 0; i < times.length; i++) {
      expect(times[i] as number).toBeGreaterThan(startedAt)
      if (i > 0) {
        expect(times[i] as number).toBeGreaterThan(times[i - 1] as number)
      }
    }
  })

  it('整体跨度落在 1.5 ~ 4.5 秒内', () => {
    const startedAt = 1_700_000_000_000
    for (let round = 0; round < 50; round++) {
      const times = buildGrabTimes(startedAt, 10)
      const span = (times[times.length - 1] as number) - startedAt
      expect(span).toBeGreaterThanOrEqual(1_500)
      expect(span).toBeLessThanOrEqual(4_500)
    }
  })

  it('非法人数抛出 RangeError', () => {
    expect(() => buildGrabTimes(Date.now(), 0)).toThrow(RangeError)
    expect(() => buildGrabTimes(Date.now(), -1)).toThrow(RangeError)
    expect(() => buildGrabTimes(Date.now(), 1.5)).toThrow(RangeError)
  })
})

describe('formatGrabTime', () => {
  it('输出时:分:秒.毫秒', () => {
    const date = new Date(2026, 0, 1, 9, 5, 7, 42)
    expect(formatGrabTime(date.getTime())).toBe('09:05:07.042')
  })
})
