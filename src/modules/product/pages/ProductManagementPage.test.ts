import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import Antd, { message, Select } from 'ant-design-vue'
import { getCategories } from '@/api/category/category.api'
import { getAdminProduct, getAdminProducts } from '@/api/product/product.api'
import type { AdminProductDto } from '@/api/product/product.dto'
import { approveProduct, rejectProduct } from '@/api/product-review/product-review.api'
import { productRoutes } from '@/modules/product/routes'
import ProductManagementPage from './ProductManagementPage.vue'

vi.mock('@/api/category/category.api', () => ({ getCategories: vi.fn() }))
vi.mock('@/api/product/product.api', () => ({
  getAdminProducts: vi.fn(),
  getAdminProduct: vi.fn(),
  forceOffShelf: vi.fn(),
}))
vi.mock('@/api/product-review/product-review.api', () => ({
  approveProduct: vi.fn(),
  rejectProduct: vi.fn(),
}))
enableAutoUnmount(afterEach)
afterEach(() => {
  message.destroy()
  vi.clearAllMocks()
  document.body.innerHTML = ''
})
const item: AdminProductDto = {
  id: 1,
  title: '数学教材',
  description: '九成新',
  sellerId: 3,
  categoryId: 4,
  categoryName: '教材教辅',
  price: 15,
  conditionLevel: '良好',
  imageUrls: ['https://example.com/1.jpg', 'https://example.com/2.jpg'],
  status: 'PENDING_REVIEW',
  tradeMethod: 'MEETUP',
  meetupLocation: null,
  createdAt: null,
  updatedAt: null,
}
async function renderPage(path = '/products') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', children: productRoutes }],
  })
  await router.push(path)
  vi.mocked(getCategories).mockResolvedValue([
    { id: 4, name: '教材教辅', enabled: true, sortOrder: 1 },
    { id: 5, name: '生活用品', enabled: false, sortOrder: 2 },
  ])
  const data: AdminProductDto[] = [
    item,
    { ...item, id: 2, status: 'ON_SALE', imageUrls: [], categoryName: null },
    { ...item, id: 3, status: 'SOLD' },
    { ...item, id: 4, status: 'REJECTED' },
    { ...item, id: 5, status: 'OFF_SHELF' },
  ]
  vi.mocked(getAdminProducts).mockImplementation(async (query) => {
    const rows = data.filter((row) => !query.status || row.status === query.status)
    return {
      success: true,
      message: null,
      errorCode: null,
      data: rows,
      pageNo: query.pageNo,
      pageSize: query.pageSize,
      totalCount: rows.length,
      totalPage: 1,
    }
  })
  const wrapper = mount(ProductManagementPage, {
    global: { plugins: [router, Antd] },
    attachTo: document.body,
  })
  await flushPromises()
  return { wrapper, router }
}

describe('商品管理与审核', () => {
  it('只展示首图和分类名称，详情保留分类 ID 和全部图片', async () => {
    const { wrapper } = await renderPage()
    const row = wrapper.get('[data-row-key="1"]')
    expect(wrapper.get('thead').text()).toContain('商品主图')
    expect(wrapper.get('thead').text()).toContain('分类名称')
    expect(wrapper.text()).not.toContain('分类 ID')
    expect(row.text()).toContain('教材教辅')
    expect(row.findAll('img')).toHaveLength(1)
    expect(row.get('img').attributes('src')).toBe(item.imageUrls[0])
    await row.get('img').trigger('error')
    expect(row.find('[aria-label="主图加载失败"]').exists()).toBe(true)
    const empty = wrapper.get('[data-row-key="2"]')
    expect(empty.find('[aria-label="暂无主图"]').exists()).toBe(true)
    expect(empty.text()).toContain('—')
    vi.mocked(getAdminProduct).mockResolvedValueOnce(item)
    await row.get('.table-actions button').trigger('click')
    await flushPromises()
    const drawer = document.querySelector('.resource-detail')!
    expect(drawer.textContent).toContain('分类名称教材教辅')
    expect(drawer.textContent).toContain('分类 ID4')
    expect(drawer.querySelectorAll('.detail-image-grid img')).toHaveLength(2)
  })
  it('按名称选择分类后提交数字 ID，包含已停用分类', async () => {
    const { wrapper } = await renderPage()
    const select = wrapper.getComponent(Select)
    expect(select.props('options')).toContainEqual({ label: '生活用品', value: 5 })
    select.vm.$emit('update:value', 5)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(getAdminProducts).toHaveBeenCalledWith({ pageNo: 1, pageSize: 20, categoryId: 5 })
  })
  it('按状态展示操作，状态下拉框与关键词组合查询，重置后显示全部商品', async () => {
    const { wrapper, router } = await renderPage()
    const actions = (id: number) =>
      wrapper
        .get('[data-row-key="' + id + '"] .table-actions')
        .text()
        .replace(/\s/g, '')
    expect(actions(1)).toBe('详情通过驳回')
    expect(actions(2)).toBe('详情强制下架')
    for (const id of [3, 4, 5]) expect(actions(id)).toBe('详情')
    expect(wrapper.find('[role="tab"]').exists()).toBe(false)
    const status = wrapper
      .findAllComponents(Select)
      .find((s) => s.props('placeholder') === '商品状态')!
    expect(status.props('options')?.map((option) => option.label)).toEqual([
      '全部商品',
      '待审核（1）',
      '在售',
      '已驳回',
      '已下架',
      '已售出',
    ])
    await wrapper.get('[aria-label="搜索关键词"]').setValue(' 教材 ')
    status.vm.$emit('update:value', 'PENDING_REVIEW')
    await flushPromises()
    expect(wrapper.findAll('[data-row-key]')).toHaveLength(5)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(router.currentRoute.value.query.status).toBe('PENDING_REVIEW')
    expect(getAdminProducts).toHaveBeenCalledWith({
      pageNo: 1,
      pageSize: 20,
      keyword: '教材',
      status: 'PENDING_REVIEW',
    })
    expect(wrapper.findAll('[data-row-key]')).toHaveLength(1)
    const reset = wrapper
      .findAll('form button')
      .find((button) => button.text().replace(/\s/g, '') === '重置')!
    await reset.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.query.status).toBeUndefined()
    expect(status.props('value')).toBeUndefined()
    expect(wrapper.findAll('[data-row-key]')).toHaveLength(5)
  })
  it.each([
    ['通过', 'ON_SALE'],
    ['驳回', 'REJECTED'],
  ] as const)('从待审列表%s后刷新失败也不再显示已处理商品', async (label, status) => {
    const { wrapper } = await renderPage('/product-reviews')
    expect(wrapper.get('form').text()).toContain('待审核（1）')
    expect(getAdminProducts).toHaveBeenCalledOnce()
    const decision = status === 'ON_SALE' ? approveProduct : rejectProduct
    vi.mocked(decision).mockResolvedValueOnce({ ...item, status })
    vi.mocked(getAdminProducts).mockRejectedValueOnce(new Error('刷新失败'))
    await wrapper
      .findAll('.table-actions button')
      .find((button) => button.text().replace(/\s/g, '') === label)!
      .trigger('click')
    await flushPromises()
    expect(document.querySelector('.ant-modal-title')?.textContent).toContain(label)
    expect(document.querySelector('.product-meta')?.textContent).toContain('分类：教材教辅')
    expect(document.querySelector('.product-description')?.textContent).toContain(item.description)
    expect(document.querySelector('.image-grid img')?.getAttribute('src')).toBe(item.imageUrls[0])
    const input = document.querySelector<HTMLTextAreaElement>('#review-reason')!
    input.value = ' 审核意见 '
    input.dispatchEvent(new Event('input', { bubbles: true }))
    document.querySelector<HTMLButtonElement>('.ant-modal-footer .ant-btn-primary')!.click()
    await flushPromises()
    expect(decision).toHaveBeenCalledWith(item.id, { reason: '审核意见' })
    expect(wrapper.find('[data-row-key="1"]').exists()).toBe(false)
    expect(wrapper.text()).toContain('刷新失败')
    expect(wrapper.get('.list-total').text()).toContain('共 0 条记录')
  })
})
