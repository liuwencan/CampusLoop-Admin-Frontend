export interface AdminProductDto {
  id: number
  sellerId: number
  categoryId: number
  categoryName: string | null
  title: string
  description: string
  price: number
  conditionLevel: string
  tradeMethod: string
  meetupLocation: string | null
  status: 'PENDING_REVIEW' | 'ON_SALE' | 'REJECTED' | 'OFF_SHELF' | 'SOLD'
  createdAt: string | null
  updatedAt: string | null
  imageUrls: string[]
}
