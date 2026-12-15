interface IdentityReviewDto {
  id: number
  userId: number
  status: 'PENDING' | 'VERIFIED' | 'REJECTED'
  reviewReason: string | null
}

export interface CampusReviewDto extends IdentityReviewDto {
  studentNumber: string
  realName: string
  schoolName: string
  campusName: string
}

export interface RealReviewDto extends IdentityReviewDto {
  maskedIdNumber: string | null
}

export interface IdentityDecisionDto {
  reason: string
}
