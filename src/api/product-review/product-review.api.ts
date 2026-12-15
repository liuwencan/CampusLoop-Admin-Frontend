import { http } from '@/services/http/client'
import type { ApiResponse } from '@/shared/types/http'
import type { ReviewDecisionDto, ReviewProductDto } from '@/api/product-review/product-review.dto'

const REVIEW_ENDPOINT = '/api/admin/content-reviews'

export async function getPendingProducts(): Promise<ReviewProductDto[]> {
  const response = await http.get<ApiResponse<ReviewProductDto[]>>(REVIEW_ENDPOINT)
  return response.data.data
}

export async function approveProduct(
  id: number,
  request: ReviewDecisionDto,
): Promise<ReviewProductDto> {
  const response = await http.post<ApiResponse<ReviewProductDto>>(
    `${REVIEW_ENDPOINT}/${id}/approve`,
    request,
  )
  return response.data.data
}

export async function rejectProduct(
  id: number,
  request: ReviewDecisionDto,
): Promise<ReviewProductDto> {
  const response = await http.post<ApiResponse<ReviewProductDto>>(
    `${REVIEW_ENDPOINT}/${id}/reject`,
    request,
  )
  return response.data.data
}
