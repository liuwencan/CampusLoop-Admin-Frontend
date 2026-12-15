import type { AdminOrderDto, AdminOrderDetailDto } from '@/api/order/order.dto'
import type { ManagedOrder } from '@/modules/order/types/order.types'
import type { ResourceDetail } from '@/shared/types/admin'
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  REFUND_STATUS_LABELS,
} from '@/shared/constants/admin'
import { dateTime, money } from '@/shared/utils/admin'
import { resolveAssetUrl } from '@/shared/utils/asset'
export function toManagedOrder(dto: AdminOrderDto): ManagedOrder {
  return {
    id: dto.id,
    number: dto.orderNo,
    itemTitle: dto.itemTitle,
    buyerId: dto.buyerId,
    sellerId: dto.sellerId,
    amount: dto.orderAmount,
    status: dto.orderStatus,
    payment: dto.paymentStatus,
    refund: dto.refundStatus,
    createdAt: dto.createdAt,
  }
}
export function toOrderDetail(dto: AdminOrderDetailDto): ResourceDetail {
  const o = dto.order,
    s = o.snapshot
  return {
    title: `订单详情 ${o.orderNo}`,
    sections: [
      {
        title: '订单信息',
        fields: [
          { label: '订单 ID', value: o.id },
          { label: '订单号', value: o.orderNo },
          { label: '商品 ID', value: o.itemId },
          { label: '商品名称', value: o.itemTitle },
          { label: '订单金额', value: money(o.orderAmount) },
          { label: '买家', value: `${dto.buyerNickname ?? '—'}（ID ${o.buyerId}）` },
          { label: '卖家', value: `${dto.sellerNickname ?? '—'}（ID ${o.sellerId}）` },
          { label: '面交地点', value: o.meetupLocation },
          { label: '订单状态', value: ORDER_STATUS_LABELS[o.orderStatus] || o.orderStatus },
          { label: '创建时间', value: dateTime(o.createdAt) },
          { label: '完成时间', value: dateTime(o.completedAt) },
          { label: '关闭时间', value: dateTime(o.closedAt) },
          { label: '关闭原因', value: o.closeReason },
        ],
      },
      {
        title: '支付与退款',
        fields: [
          { label: '支付状态', value: PAYMENT_STATUS_LABELS[o.paymentStatus] || o.paymentStatus },
          { label: '支付宝交易号', value: o.alipayTradeNo },
          { label: '支付截止', value: dateTime(o.paymentDeadlineAt) },
          { label: '支付时间', value: dateTime(o.paidAt) },
          { label: '退款状态', value: REFUND_STATUS_LABELS[o.refundStatus] || o.refundStatus },
          { label: '退款编号', value: o.refundNo },
          { label: '退款原因', value: o.refundReason },
          { label: '退款时间', value: dateTime(o.refundedAt) },
        ],
      },
      {
        title: '下单时商品快照',
        fields: s
          ? [
              { label: '快照 ID', value: s.id },
              { label: '标题', value: s.title },
              { label: '描述', value: s.description },
              { label: '价格', value: money(s.price) },
              { label: '分类', value: s.categoryName },
              { label: '成色', value: s.conditionLevel },
              { label: '快照时间', value: dateTime(s.createdAt) },
            ]
          : [{ label: '快照', value: '暂无快照' }],
      },
    ],
    images: (s?.imageUrls || o.itemImageUrls || []).map(resolveAssetUrl).filter(Boolean),
  }
}
