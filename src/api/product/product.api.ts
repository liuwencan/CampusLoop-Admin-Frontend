import { http } from '@/services/http/client'
import type { ApiResponse } from '@/shared/types/http'
import type { AdminQuery, PageResponse } from '@/shared/types/admin'
import type { AdminProductDto } from '@/api/product/product.dto'
const ENDPOINT = '/api/admin/items'
export async function getAdminProducts(query: AdminQuery): Promise<PageResponse<AdminProductDto>> {
  return (await http.get<PageResponse<AdminProductDto>>(ENDPOINT, { params: query })).data
}
export async function getAdminProduct(id: number): Promise<AdminProductDto> {
  return (await http.get<ApiResponse<AdminProductDto>>(`${ENDPOINT}/${id}`)).data.data
}
export async function forceOffShelf(id: number, request: { reason: string }): Promise<void> {
  await http.post(`${ENDPOINT}/${id}/force-off-shelf`, request)
}
