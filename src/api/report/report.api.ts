import { http } from '@/services/http/client'
import type { ApiResponse } from '@/shared/types/http'
import type { AdminQuery, PageResponse } from '@/shared/types/admin'
import type { AdminReportDto, HandleReportDto } from '@/api/report/report.dto'
const ENDPOINT = '/api/admin/reports'
export async function getAdminReports(query: AdminQuery): Promise<PageResponse<AdminReportDto>> {
  return (await http.get<PageResponse<AdminReportDto>>(ENDPOINT, { params: query })).data
}
export async function getAdminReport(id: number): Promise<AdminReportDto> {
  return (await http.get<ApiResponse<AdminReportDto>>(`${ENDPOINT}/${id}`)).data.data
}
export async function handleReport(id: number, request: HandleReportDto): Promise<AdminReportDto> {
  return (await http.post<ApiResponse<AdminReportDto>>(`${ENDPOINT}/${id}/handle`, request)).data
    .data
}
