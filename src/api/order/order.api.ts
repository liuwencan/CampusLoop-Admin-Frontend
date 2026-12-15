import { http } from '@/services/http/client'
import type { ApiResponse } from '@/shared/types/http'
import type { AdminQuery, PageResponse } from '@/shared/types/admin'
import type { AdminOrderDto, AdminOrderDetailDto } from '@/api/order/order.dto'
const ENDPOINT = '/api/admin/orders'
export async function getAdminOrders(query: AdminQuery): Promise<PageResponse<AdminOrderDto>> {
  return (await http.get<PageResponse<AdminOrderDto>>(ENDPOINT, { params: query })).data
}
export async function getAdminOrder(id: number): Promise<AdminOrderDetailDto> {
  return (await http.get<ApiResponse<AdminOrderDetailDto>>(`${ENDPOINT}/${id}`)).data.data
}
