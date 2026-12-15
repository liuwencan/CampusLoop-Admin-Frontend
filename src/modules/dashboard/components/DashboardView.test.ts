import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { Alert, Button, Empty, Input, Spin, Table } from 'ant-design-vue'
import { getDashboard } from '@/api/dashboard/dashboard.api'
import DashboardView from '@/modules/dashboard/components/DashboardView.vue'
vi.mock('@/api/dashboard/dashboard.api', () => ({
  getDashboard: vi.fn(),
  getTradeStatistics: vi.fn(),
}))
const wrappers: ReturnType<typeof mount>[] = []
afterEach(() => {
  wrappers.forEach((w) => w.unmount())
  wrappers.length = 0
})
describe('看板真实响应展示', () => {
  it('展示累计与当日明细，日期倒置不发送请求', async () => {
    vi.mocked(getDashboard).mockResolvedValue({
      totalUsers: 120,
      activeUsers: 110,
      disabledUsers: 10,
      totalItems: 30,
      onSaleItems: 20,
      pendingItems: 10,
      totalOrders: 50,
      pendingPaymentOrders: 4,
      waitingHandoverOrders: 5,
      completedOrders: 41,
      totalPaidAmount: 1234,
      refundedAmount: 34,
      pendingReports: 2,
      pendingCampusIdentities: 3,
      pendingRealIdentities: 1,
      dailyTrades: [{ date: '2026-12-11', orders: 4, paidAmount: 100, completedOrders: 2 }],
    })
    const wrapper = mount(DashboardView, {
      global: { plugins: [Alert, Button, Empty, Input, Spin, Table] },
    })
    wrappers.push(wrapper)
    await flushPromises()
    expect(wrapper.text()).toContain('120')
    expect(wrapper.text()).toContain('正常 110 · 停用 10')
    expect(wrapper.text()).toContain('2026-12-11')
    expect(wrapper.text()).toContain('累计支付金额')
    const calls = vi.mocked(getDashboard).mock.calls.length
    await wrapper.get('[aria-label="统计开始日期"]').setValue('2026-12-12')
    await wrapper.get('[aria-label="统计结束日期"]').setValue('2026-12-11')
    await wrapper.get('form').trigger('submit')
    expect(getDashboard).toHaveBeenCalledTimes(calls)
    expect(wrapper.text()).toContain('开始日期不能晚于结束日期')
  })
})
