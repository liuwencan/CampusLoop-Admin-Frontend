import { afterEach, describe, expect, it } from 'vitest'
import MockAdapter from 'axios-mock-adapter'
import { http, configureHttpSession } from '@/services/http/client'
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from '@/api/category/category.api'

const mock = new MockAdapter(http)
const category = { id: 1, name: '教材教辅', sortOrder: 10, enabled: false }
const request = { name: category.name, sortOrder: category.sortOrder, enabled: category.enabled }
afterEach(() => mock.reset())

describe('分类接口契约', () => {
  it('后台列表包含停用分类且携带鉴权', async () => {
    configureHttpSession({ getToken: () => 'category-test-token', onUnauthorized: () => {} })
    mock.onGet('/api/admin/categories').reply(200, { success: true, data: [category] })
    expect(await getCategories()).toEqual([category])
    expect(mock.history.get[0]?.headers?.Authorization).toBe('Bearer category-test-token')
  })
  it('新增发送名称、排序与启用状态', async () => {
    mock.onPost('/api/admin/categories', request).reply(200, { success: true, data: category })
    expect(await createCategory(request)).toEqual(category)
  })
  it('修改使用 PUT 完整对象，包括 enabled:false 和 sortOrder:0', async () => {
    const body = { ...request, sortOrder: 0 }
    mock
      .onPut('/api/admin/categories/1', body)
      .reply(200, { success: true, data: { ...category, sortOrder: 0 } })
    expect(await updateCategory(1, body)).toEqual({ ...category, sortOrder: 0 })
  })
  it('删除接受成功空响应', async () => {
    mock.onDelete('/api/admin/categories/1').reply(200, { success: true, data: null })
    await expect(deleteCategory(1)).resolves.toBeUndefined()
  })
  it('已引用分类的冲突保留后端原因', async () => {
    mock.onDelete('/api/admin/categories/1').reply(409, {
      success: false,
      errorCode: 'CATEGORY_IN_USE',
      message: '分类已被商品引用，不能删除',
      data: null,
    })
    await expect(deleteCategory(1)).rejects.toMatchObject({
      status: 409,
      code: 'CATEGORY_IN_USE',
      message: '分类已被商品引用，不能删除',
    })
  })
})
