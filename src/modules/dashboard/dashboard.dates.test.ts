import { afterEach, describe, expect, it, vi } from 'vitest'
import { defaultDateRange, dateRangeError } from '@/modules/dashboard/dashboard.dates'
afterEach(() => vi.useRealTimers())
describe('统计日期', () => {
  it('北京时间默认最近七天', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-10T17:00:00Z'))
    expect(defaultDateRange()).toEqual({ startDate: '2026-12-05', endDate: '2026-12-11' })
  })
  it('限制 366 天，校验倒置及空日期', () => {
    expect(dateRangeError('2024-01-01', '2024-12-31')).toBe('')
    expect(dateRangeError('2024-01-01', '2025-01-01')).toContain('366')
    expect(dateRangeError('2026-12-11', '2026-12-10')).not.toBe('')
    expect(dateRangeError('', '')).not.toBe('')
  })
})
