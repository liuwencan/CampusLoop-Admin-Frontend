export function defaultDateRange(): { startDate: string; endDate: string } {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
  const end = new Date(`${today}T00:00:00Z`)
  const start = new Date(end.getTime() - 6 * 86400000)
  return { startDate: start.toISOString().slice(0, 10), endDate: today }
}
export function dateRangeError(start: string, end: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end))
    return '请选择完整的起止日期'
  const days = (Date.parse(end) - Date.parse(start)) / 86400000 + 1
  if (!Number.isFinite(days) || days < 1) return '开始日期不能晚于结束日期'
  return days > 366 ? '日期范围最多 366 天' : ''
}
