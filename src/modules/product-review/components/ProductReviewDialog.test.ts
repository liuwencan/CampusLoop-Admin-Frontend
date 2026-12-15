import { afterEach, describe, expect, it } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { Button, Form, Image, Input, Modal } from 'ant-design-vue'
import ProductReviewDialog from '@/modules/product-review/components/ProductReviewDialog.vue'

const wrappers: ReturnType<typeof mount>[] = []
function setup() {
  const wrapper = mount(ProductReviewDialog, {
    props: {
      open: false,
      decision: 'approve',
      submitting: false,
      product: {
        id: 1,
        sellerId: 2,
        categoryId: 3,
        title: '教材',
        description: '九成新',
        price: 20,
        condition: '良好',
        status: 'PENDING_REVIEW',
        images: [],
        unavailableImageCount: 0,
      },
    },
    global: { plugins: [Button, Form, Image, Input, Modal] },
    attachTo: document.body,
  })
  wrappers.push(wrapper)
  return wrapper
}
afterEach(() => {
  wrappers.forEach((wrapper) => wrapper.unmount())
  wrappers.length = 0
  document.body.innerHTML = ''
})
describe('商品审核表单', () => {
  it('空意见不能提交，填写有效意见后提交', async () => {
    const wrapper = setup()
    await wrapper.setProps({ open: true })
    await flushPromises()
    const save = document.querySelector<HTMLButtonElement>('.ant-modal-footer .ant-btn-primary')!
    save.click()
    await flushPromises()
    expect(wrapper.emitted('submit')).toBeUndefined()
    expect(document.body.textContent).toContain('请填写审核意见')
    const reason = document.querySelector<HTMLTextAreaElement>('#review-reason')!
    reason.value = ' 内容符合规范 '
    reason.dispatchEvent(new Event('input', { bubbles: true }))
    save.click()
    await flushPromises()
    expect(wrapper.emitted('submit')?.[0]).toEqual([
      { decision: 'approve', reason: '内容符合规范' },
    ])
  })
  it('审核意见限制 500 字，重开弹窗清空意见', async () => {
    const wrapper = setup()
    await wrapper.setProps({ open: true })
    await flushPromises()
    const reason = document.querySelector<HTMLTextAreaElement>('#review-reason')!
    reason.value = '审'.repeat(500)
    reason.dispatchEvent(new Event('input', { bubbles: true }))
    document.querySelector<HTMLButtonElement>('.ant-modal-footer .ant-btn-primary')!.click()
    await flushPromises()
    expect(reason.value).toHaveLength(500)
    expect(wrapper.emitted('submit')?.[0]).toEqual([
      { decision: 'approve', reason: '审'.repeat(500) },
    ])
    await wrapper.setProps({ open: false })
    await wrapper.setProps({ open: true })
    await flushPromises()
    expect(document.querySelector<HTMLTextAreaElement>('#review-reason')?.value).toBe('')
  })
})
