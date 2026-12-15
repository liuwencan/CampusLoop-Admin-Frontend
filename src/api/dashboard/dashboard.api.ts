import { http } from '@/services/http/client'
import type { ApiResponse } from '@/shared/types/http'
import type { DashboardDto, TradeStatisticsDto } from '@/api/dashboard/dashboard.dto'
export interface DateQuery {
  startDate?: string
  endDate?: string
}
const ENDPOINT = '/api/admin/dashboard'
export async function getDashboard(query: DateQuery): Promise<DashboardDto> {
  return (await http.get<ApiResponse<DashboardDto>>(ENDPOINT, { params: query })).data.data
}
export async function getTradeStatistics(query: DateQuery): Promise<TradeStatisticsDto> {
  return (
    await http.get<ApiResponse<TradeStatisticsDto>>(`${ENDPOINT}/trade-statistics`, {
      params: query,
    })
  ).data.data
}
