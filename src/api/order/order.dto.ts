export interface OrderSnapshotDto {
  id: number
  title: string
  description: string
  price: number
  categoryName: string | null
  conditionLevel: string
  imageUrls: string[]
  createdAt: string | null
}
export interface AdminOrderDto {
  id: number
  orderNo: string
  itemId: number
  itemTitle: string
  itemDescription: string
  itemImageUrls: string[]
  itemPrice: number
  buyerId: number
  sellerId: number
  orderAmount: number
  meetupLocation: string | null
  orderStatus: string
  paymentStatus: string
  alipayTradeNo: string | null
  paymentDeadlineAt: string | null
  paidAt: string | null
  refundStatus: string
  refundNo: string | null
  refundReason: string | null
  refundedAt: string | null
  completedAt: string | null
  closedAt: string | null
  closeReason: string | null
  createdAt: string | null
  updatedAt: string | null
  snapshot: OrderSnapshotDto | null
}
export interface AdminOrderDetailDto {
  order: AdminOrderDto
  buyerNickname: string | null
  sellerNickname: string | null
}
