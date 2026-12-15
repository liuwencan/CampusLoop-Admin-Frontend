export interface Category {
  id: number
  name: string
  sortOrder: number
  enabled: boolean
}

export interface CategoryFormValues {
  name: string
  sortOrder: number
  enabled: boolean
}

export type CategoryStatusFilter = 'all' | 'enabled' | 'disabled'
