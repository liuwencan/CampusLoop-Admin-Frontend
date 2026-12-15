export interface ReviewProduct {
  id: number
  sellerId: number
  categoryId: number
  categoryName?: string | null
  title: string
  description: string
  price: number
  condition: string
  status: 'PENDING_REVIEW' | 'ON_SALE' | 'REJECTED' | 'OFF_SHELF' | 'SOLD'
  images: string[]
  unavailableImageCount: number
}

export type ReviewDecision = 'approve' | 'reject'
export interface ReviewSubmission {
  decision: ReviewDecision
  reason: string
}
