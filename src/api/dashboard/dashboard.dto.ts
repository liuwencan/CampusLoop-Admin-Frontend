export interface DailyTradeDto {
  date: string
  orders: number
  paidAmount: number
  completedOrders: number
}
export interface DashboardDto {
  totalUsers: number
  activeUsers: number
  disabledUsers: number
  totalItems: number
  onSaleItems: number
  pendingItems: number
  totalOrders: number
  pendingPaymentOrders: number
  waitingHandoverOrders: number
  completedOrders: number
  totalPaidAmount: number
  refundedAmount: number
  pendingReports: number
  pendingCampusIdentities: number
  pendingRealIdentities: number
  dailyTrades: DailyTradeDto[]
}
export interface TradeDayDto {
  date: string
  createdOrders: number
  paidOrders: number
  paidAmount: number
  completedOrders: number
  completedAmount: number
  refundedOrders: number
  refundedAmount: number
}
export interface TradeStatisticsDto {
  startDate: string
  endDate: string
  createdOrders: number
  paidOrders: number
  paidAmount: number
  completedOrders: number
  completedAmount: number
  refundedOrders: number
  refundedAmount: number
  netPaidAmount: number
  days: TradeDayDto[]
}
