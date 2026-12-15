import type { ApiResponse } from '@/shared/types/http'

export interface AdminQuery {
  pageNo: number
  pageSize: number
  keyword?: string
  startDate?: string
  endDate?: string
  [key: string]: string | number | undefined
}
export interface PageResponse<T> extends ApiResponse<T[]> {
  pageNo: number
  pageSize: number
  totalCount: number
  totalPage: number
}
export interface PageResult<T> {
  rows: T[]
  page: number
  size: number
  total: number
}
export interface SelectOption<T extends string | number = string> {
  value: T
  label: string
}
export interface AdminFilter {
  key: string
  label: string
  options?: SelectOption<string | number>[]
  numeric?: boolean
}
export interface DetailField {
  label: string
  value: string | number | null | undefined
}
export interface DetailSection {
  title: string
  fields: DetailField[]
}
export interface ResourceDetail {
  title: string
  avatar?: { name: string; url: string | null }
  sections: DetailSection[]
  images?: string[]
}
export interface ActionValues {
  selection: string
  secondary: string
  reason: string
}
