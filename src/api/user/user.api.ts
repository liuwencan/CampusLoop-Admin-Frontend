import { http } from '@/services/http/client'
import type { ApiResponse } from '@/shared/types/http'
import type { AdminQuery, PageResponse } from '@/shared/types/admin'
import type { AdminUserDetailDto, AdminUserDto } from '@/api/user/user.dto'
const ENDPOINT = '/api/admin/users'
export async function getAdminUsers(query: AdminQuery): Promise<PageResponse<AdminUserDto>> {
  return (await http.get<PageResponse<AdminUserDto>>(ENDPOINT, { params: query })).data
}
export async function getAdminUser(id: number): Promise<AdminUserDetailDto> {
  return (await http.get<ApiResponse<AdminUserDetailDto>>(`${ENDPOINT}/${id}`)).data.data
}
export async function changeUserStatus(
  id: number,
  request: { accountStatus: AdminUserDto['accountStatus']; reason: string },
): Promise<void> {
  await http.put(`${ENDPOINT}/${id}/status`, request)
}
export async function changeUserRole(
  id: number,
  request: { role: 'USER' | 'ADMIN' },
): Promise<void> {
  await http.put(`${ENDPOINT}/${id}/role`, request)
}
