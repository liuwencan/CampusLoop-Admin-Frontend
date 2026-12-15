import type { PageResponse, PageResult, SelectOption } from '@/shared/types/admin'

export function toPageResult<T, U>(response: PageResponse<T>, adapt: (row: T) => U): PageResult<U> {
  return {
    rows: response.data.map(adapt),
    page: response.pageNo,
    size: response.pageSize,
    total: response.totalCount,
  }
}
export function enumOptions(labels: Record<string, string>): SelectOption[] {
  return Object.entries(labels).map(([value, label]) => ({ value, label }))
}
export function money(value: number | null | undefined): string {
  return value == null
    ? '—'
    : new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(value)
}
export function dateTime(value: string | null | undefined): string {
  return value ? value.replace('T', ' ') : '—'
}
