import { http } from '@/services/http/client'
import type { ApiResponse } from '@/shared/types/http'
import type { CategoryDto, CategoryUpsertDto } from '@/api/category/category.dto'

const CATEGORY_ENDPOINT = '/api/admin/categories'

export async function getCategories(): Promise<CategoryDto[]> {
  const response = await http.get<ApiResponse<CategoryDto[]>>(CATEGORY_ENDPOINT)
  return response.data.data
}

export async function createCategory(request: CategoryUpsertDto): Promise<CategoryDto> {
  const response = await http.post<ApiResponse<CategoryDto>>(CATEGORY_ENDPOINT, request)
  return response.data.data
}

export async function updateCategory(id: number, request: CategoryUpsertDto): Promise<CategoryDto> {
  const response = await http.put<ApiResponse<CategoryDto>>(`${CATEGORY_ENDPOINT}/${id}`, request)
  return response.data.data
}

export async function deleteCategory(id: number): Promise<void> {
  await http.delete<ApiResponse<null>>(`${CATEGORY_ENDPOINT}/${id}`)
}
