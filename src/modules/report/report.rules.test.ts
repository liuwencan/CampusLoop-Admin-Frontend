import { describe, expect, it } from 'vitest'
import { reportActions } from '@/modules/report/report.rules'
describe('举报处理边界', () => {
  it.each(['ITEM', 'USER', 'ORDER'] as const)('驳回 %s 只能记录结论', (target) => {
    expect(reportActions(target, 'REJECTED').map((x) => x.value)).toEqual(['NONE'])
  })
  it('商品只能联动下架，用户只能联动封禁，订单只记录结论', () => {
    expect(reportActions('ITEM', 'RESOLVED').map((x) => x.value)).toEqual([
      'NONE',
      'OFF_SHELF_ITEM',
    ])
    expect(reportActions('USER', 'RESOLVED').map((x) => x.value)).toEqual(['NONE', 'BAN_USER'])
    expect(reportActions('ORDER', 'RESOLVED').map((x) => x.value)).toEqual(['NONE'])
  })
})
