export interface CategoryDto {
  id: number
  name: string
  sortOrder: number
  enabled: boolean
}

export interface CategoryUpsertDto {
  name: string
  sortOrder: number
  enabled: boolean
}
