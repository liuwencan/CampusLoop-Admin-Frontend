import type { CategoryDto, CategoryUpsertDto } from '@/api/category/category.dto'
import type { Category, CategoryFormValues } from '@/modules/category/types/category.types'

export function toCategory(dto: CategoryDto): Category {
  return { id: dto.id, name: dto.name, sortOrder: dto.sortOrder, enabled: dto.enabled }
}

export function toCategoryRequest(values: CategoryFormValues): CategoryUpsertDto {
  return { name: values.name.trim(), sortOrder: values.sortOrder, enabled: values.enabled }
}
