export interface ManagedOrder {
  id: number
  number: string
  itemTitle: string
  buyerId: number
  sellerId: number
  amount: number
  status: string
  payment: string
  refund: string
  createdAt: string | null
}
