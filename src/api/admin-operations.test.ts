import { afterEach, describe, expect, it } from 'vitest'
import MockAdapter from 'axios-mock-adapter'
import { http } from '@/services/http/client'
import { getAdminUser, getAdminUsers, changeUserRole, changeUserStatus } from '@/api/user/user.api'
import { getAdminProduct, getAdminProducts, forceOffShelf } from '@/api/product/product.api'
import { getAdminOrder, getAdminOrders } from '@/api/order/order.api'
import { getAdminReport, getAdminReports, handleReport } from '@/api/report/report.api'
import { getDashboard, getTradeStatistics } from '@/api/dashboard/dashboard.api'

const mock = new MockAdapter(http)
afterEach(() => mock.reset())
describe('管理端运营接口契约', () => {
  it.each([
    { path: 'users', call: getAdminUsers, filter: { role: 'AI', accountStatus: 'ACTIVE' } },
    { path: 'items', call: getAdminProducts, filter: { status: 'SOLD', sellerId: 2 } },
    { path: 'orders', call: getAdminOrders, filter: { paymentStatus: 'PAID', buyerId: 3 } },
    { path: 'reports', call: getAdminReports, filter: { targetType: 'ITEM', status: 'PENDING' } },
  ])('$path 保留服务端分页与查询参数', async ({ path, call, filter }) => {
    const params = {
      pageNo: 2,
      pageSize: 20,
      keyword: '教材',
      startDate: '2026-12-01',
      endDate: '2026-12-11',
      ...filter,
    }
    const body = { success: true, data: [], pageNo: 2, pageSize: 20, totalCount: 36, totalPage: 2 }
    mock.onGet(`/api/admin/${path}`, { params }).reply(200, body)
    expect(await call(params)).toEqual(body)
  })
  it.each([
    { path: 'users', call: getAdminUser },
    { path: 'items', call: getAdminProduct },
    { path: 'orders', call: getAdminOrder },
    { path: 'reports', call: getAdminReport },
  ])('$path 详情使用管理员接口', async ({ path, call }) => {
    mock.onGet(`/api/admin/${path}/9`).reply(200, { success: true, data: { id: 9 } })
    expect(await call(9)).toEqual({ id: 9 })
  })
  it('修改用户状态和角色使用完整契约', async () => {
    mock
      .onPut('/api/admin/users/2/status', { accountStatus: 'DISABLED', reason: '核实违规' })
      .reply(200, { success: true, data: null })
    mock
      .onPut('/api/admin/users/2/role', { role: 'ADMIN' })
      .reply(200, { success: true, data: null })
    await expect(
      changeUserStatus(2, { accountStatus: 'DISABLED', reason: '核实违规' }),
    ).resolves.toBeUndefined()
    await expect(changeUserRole(2, { role: 'ADMIN' })).resolves.toBeUndefined()
  })
  it('下架冲突透传原因，举报提交使用 status/action/reason', async () => {
    mock
      .onPost('/api/admin/items/3/force-off-shelf', { reason: '违规' })
      .reply(409, { success: false, errorCode: 'RESOURCE_CONFLICT', message: '存在进行中订单' })
    await expect(forceOffShelf(3, { reason: '违规' })).rejects.toMatchObject({
      status: 409,
      message: '存在进行中订单',
    })
    const body = { status: 'RESOLVED', action: 'OFF_SHELF_ITEM', reason: '核实违规' } as const
    mock
      .onPost('/api/admin/reports/4/handle', body)
      .reply(200, { success: true, data: { id: 4, status: 'RESOLVED' } })
    expect(await handleReport(4, body)).toEqual({ id: 4, status: 'RESOLVED' })
  })
  it('看板和交易统计传递指定日期', async () => {
    const params = { startDate: '2026-12-01', endDate: '2026-12-11' }
    mock
      .onGet('/api/admin/dashboard', { params })
      .reply(200, { success: true, data: { totalUsers: 10 } })
    mock
      .onGet('/api/admin/dashboard/trade-statistics', { params })
      .reply(200, { success: true, data: { netPaidAmount: -10 } })
    expect(await getDashboard(params)).toEqual({ totalUsers: 10 })
    expect(await getTradeStatistics(params)).toEqual({ netPaidAmount: -10 })
  })
})
