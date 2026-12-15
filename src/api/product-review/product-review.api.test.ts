import { afterEach, describe, expect, it, vi } from 'vitest'
import MockAdapter from 'axios-mock-adapter'
import { configureHttpSession, http } from '@/services/http/client'
import {
  approveProduct,
  getPendingProducts,
  rejectProduct,
} from '@/api/product-review/product-review.api'

const mock = new MockAdapter(http)
afterEach(() => mock.reset())
describe('商品审核接口', () => {
  it('读取管理员待审列表并携带 token', async () => {
    configureHttpSession({ getToken: () => 'review-test-token', onUnauthorized: vi.fn() })
    mock.onGet('/api/admin/content-reviews').reply(200, { success: true, data: [] })
    expect(await getPendingProducts()).toEqual([])
    expect(mock.history.get[0]?.headers?.Authorization).toBe('Bearer review-test-token')
  })
  it.each([
    { action: 'approve', call: approveProduct, status: 'ON_SALE' },
    { action: 'reject', call: rejectProduct, status: 'REJECTED' },
  ])('$action 使用商品 ID 并发送 reason', async ({ action, call, status }) => {
    mock
      .onPost(`/api/admin/content-reviews/30001/${action}`, { reason: '审核意见' })
      .reply(200, { success: true, data: { id: 30001, status } })
    expect(await call(30001, { reason: '审核意见' })).toMatchObject({ id: 30001, status })
  })
  it('重复审核返回冲突原因', async () => {
    mock.onPost('/api/admin/content-reviews/30001/approve').reply(409, {
      success: false,
      errorCode: 'RESOURCE_CONFLICT',
      message: '商品不在待审核状态',
      data: null,
    })
    await expect(approveProduct(30001, { reason: '通过' })).rejects.toMatchObject({
      status: 409,
      code: 'RESOURCE_CONFLICT',
      message: '商品不在待审核状态',
    })
  })
})
