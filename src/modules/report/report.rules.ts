import type { ManagedReport } from '@/modules/report/types/report.types'
import { enumOptions } from '@/shared/utils/admin'
export function reportActions(target: ManagedReport['target'], status: string) {
  if (status === 'REJECTED' || target === 'ORDER') return enumOptions({ NONE: '仅记录结论' })
  return target === 'ITEM'
    ? enumOptions({ NONE: '仅记录结论', OFF_SHELF_ITEM: '下架被举报商品' })
    : enumOptions({ NONE: '仅记录结论', BAN_USER: '封禁被举报用户' })
}
