export interface AdminReportDto {
  id: number
  reporterId: number
  targetType: 'ITEM' | 'USER' | 'ORDER'
  targetId: number
  reason: string
  evidence: string | null
  status: 'PENDING' | 'RESOLVED' | 'REJECTED'
  handleAction: string | null
  handleReason: string | null
  handledBy: number | null
  handledAt: string | null
  createdAt: string | null
  updatedAt: string | null
}
export interface HandleReportDto {
  status: 'RESOLVED' | 'REJECTED'
  action: 'NONE' | 'OFF_SHELF_ITEM' | 'BAN_USER'
  reason: string
}
