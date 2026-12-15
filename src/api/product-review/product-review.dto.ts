export type ReviewProductStatusDto =
  'PENDING_REVIEW' | 'ON_SALE' | 'REJECTED' | 'OFF_SHELF' | 'SOLD'

export interface ReviewProductDto {
  id: number
  sellerId: number
  categoryId: number
  title: string
  description: string
  price: number
  conditionLevel: string
  status: ReviewProductStatusDto
  imageUrls: string[]
}

export interface ReviewDecisionDto {
  reason: string
}
