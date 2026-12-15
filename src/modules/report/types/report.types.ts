export interface ManagedReport {
  id: number
  reporterId: number
  target: 'ITEM' | 'USER' | 'ORDER'
  targetId: number
  reason: string
  status: 'PENDING' | 'RESOLVED' | 'REJECTED'
  createdAt: string | null
}
