import type { DashboardDto, TradeStatisticsDto } from '@/api/dashboard/dashboard.dto'
import type { DashboardOverview } from '@/modules/dashboard/types/dashboard.types'
export function toDashboard(dto: DashboardDto): DashboardOverview {
  return {
    metrics: [
      {
        label: '用户总数',
        value: dto.totalUsers,
        note: `正常 ${dto.activeUsers} · 停用 ${dto.disabledUsers}`,
      },
      {
        label: '商品总数',
        value: dto.totalItems,
        note: `在售 ${dto.onSaleItems} · 待审 ${dto.pendingItems}`,
      },
      { label: '累计订单', value: dto.totalOrders, note: `已完成 ${dto.completedOrders}` },
      {
        label: '累计支付金额',
        value: dto.totalPaidAmount,
        currency: true,
        note: '包含之后发生退款的订单',
      },
      { label: '成功退款金额', value: dto.refundedAmount, currency: true },
      { label: '待支付订单', value: dto.pendingPaymentOrders },
      { label: '待面交订单', value: dto.waitingHandoverOrders },
      { label: '待处理举报', value: dto.pendingReports },
      { label: '待审校园认证', value: dto.pendingCampusIdentities },
      { label: '待审实名认证', value: dto.pendingRealIdentities },
    ],
    daily: dto.dailyTrades.map((day) => ({
      id: day.date,
      date: day.date,
      orders: day.orders,
      paidAmount: day.paidAmount,
      completedOrders: day.completedOrders,
    })),
  }
}
export function toTradeStatistics(dto: TradeStatisticsDto): DashboardOverview {
  return {
    metrics: [
      { label: '本期下单数', value: dto.createdOrders },
      { label: '本期支付订单', value: dto.paidOrders },
      { label: '本期支付金额', value: dto.paidAmount, currency: true },
      { label: '本期完成订单', value: dto.completedOrders },
      { label: '本期完成金额', value: dto.completedAmount, currency: true },
      { label: '本期退款订单', value: dto.refundedOrders },
      { label: '本期退款金额', value: dto.refundedAmount, currency: true },
      {
        label: '本期净支付',
        value: dto.netPaidAmount,
        currency: true,
        note: '本期支付减退款，跨期退款时可为负数',
      },
    ],
    daily: dto.days.map((day) => ({ ...day, id: day.date, orders: day.createdOrders })),
  }
}
