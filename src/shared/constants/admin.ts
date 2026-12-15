export const ROLE_LABELS: Record<string, string> = {
  USER: '普通用户',
  ADMIN: '管理员',
  SUPER_ADMIN: '超级管理员',
  AI: '系统助手',
}
export const ACCOUNT_STATUS_LABELS: Record<string, string> = {
  ACTIVE: '正常',
  DISABLED: '停用',
}
export const ITEM_STATUS_LABELS: Record<string, string> = {
  PENDING_REVIEW: '待审核',
  ON_SALE: '在售',
  REJECTED: '已驳回',
  OFF_SHELF: '已下架',
  SOLD: '已售出',
}
export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: '待支付',
  WAITING_HANDOVER: '待面交',
  COMPLETED: '已完成',
  CLOSED: '已关闭',
}
export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  UNPAID: '未支付',
  PAID: '已支付',
  PAYMENT_FAILED: '支付失败',
  CLOSED: '已关闭',
}
export const REFUND_STATUS_LABELS: Record<string, string> = {
  NONE: '无退款',
  PROCESSING: '退款中',
  FAILED: '退款失败',
  SUCCESS: '退款成功',
}
export const IDENTITY_STATUS_LABELS: Record<string, string> = {
  UNSUBMITTED: '未提交',
  PENDING: '待审核',
  VERIFIED: '已认证',
  REJECTED: '已拒绝',
}
export const REPORT_STATUS_LABELS: Record<string, string> = {
  PENDING: '待处理',
  RESOLVED: '已处理',
  REJECTED: '已驳回',
}
export const REPORT_TARGET_LABELS: Record<string, string> = {
  ITEM: '商品',
  USER: '用户',
  ORDER: '订单',
}
export const REPORT_ACTION_LABELS: Record<string, string> = {
  NONE: '仅记录结论',
  OFF_SHELF_ITEM: '下架商品',
  BAN_USER: '封禁用户',
}
export const ADMIN_REASON_MAX_LENGTH = 500
