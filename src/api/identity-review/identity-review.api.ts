import { http } from '@/services/http/client'
import type { ApiResponse } from '@/shared/types/http'
import type { CampusReviewDto, RealReviewDto, IdentityDecisionDto } from './identity-review.dto'

function createReviewApi<T>(endpoint: string) {
  return {
    async pending(): Promise<T[]> {
      const response = await http.get<ApiResponse<T[]>>(endpoint)
      return response.data.data
    },
    async decide(
      applicationId: number,
      decision: 'approve' | 'reject',
      request: IdentityDecisionDto,
    ): Promise<T> {
      const response = await http.post<ApiResponse<T>>(
        `${endpoint}/${applicationId}/${decision}`,
        request,
      )
      return response.data.data
    },
  }
}

export const campusReviews = createReviewApi<CampusReviewDto>(
  '/api/admin/campus-identity-verifications',
)
export const realReviews = createReviewApi<RealReviewDto>('/api/admin/identity-verifications')
