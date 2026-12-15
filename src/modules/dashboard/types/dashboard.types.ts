export interface Metric {
  label: string
  value: number
  currency?: boolean
  note?: string
}
export interface TradeDay {
  id: string
  date: string
  orders: number
  paidOrders?: number
  paidAmount: number
  completedOrders: number
  completedAmount?: number
  refundedOrders?: number
  refundedAmount?: number
}
export interface DashboardOverview {
  metrics: Metric[]
  daily: TradeDay[]
}
