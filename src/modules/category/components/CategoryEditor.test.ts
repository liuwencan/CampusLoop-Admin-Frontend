import { afterEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { Button, Form, Input, InputNumber, Modal, Switch } from 'ant-design-vue'
import CategoryEditor from '@/modules/category/components/CategoryEditor.vue'

const wrappers: ReturnType<typeof mount>[] = []
function render() {
  const wrapper = mount(CategoryEditor, {
    props: { open: false, category: null, saving: false },
    global: { plugins: [Button, Form, Input, InputNumber, Modal, Switch] },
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

describe('分类编辑表单', () => {
  it('拒绝空名称，合法输入通过保存事件提交', async () => {
    const wrapper = render()
    await wrapper.setProps({ open: true })
    await flushPromises()
    const save = document.querySelector<HTMLButtonElement>('.ant-modal-footer .ant-btn-primary')!
    save.click()
    await flushPromises()
    expect(wrapper.emitted('save')).toBeUndefined()
    expect(document.body.textContent).toContain('请输入分类名称')
    const input = document.querySelector<HTMLInputElement>('#category-name')!
    input.value = '教材教辅'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    save.click()
    await flushPromises()
    expect(wrapper.emitted('save')?.[0]).toEqual([
      { name: '教材教辅', sortOrder: 0, enabled: true },
    ])
  })
  it('编辑可回填停用状态，再次新增清空上次内容', async () => {
    const wrapper = render()
    await wrapper.setProps({
      category: { id: 2, name: '数码产品', sortOrder: 10, enabled: false },
      open: true,
    })
    await flushPromises()
    expect(document.querySelector<HTMLInputElement>('#category-name')?.value).toBe('数码产品')
    expect(document.querySelector('[role="switch"]')?.getAttribute('aria-checked')).toBe('false')
    await wrapper.setProps({ open: false })
    await wrapper.setProps({ open: true, category: null })
    await flushPromises()
    expect(document.querySelector<HTMLInputElement>('#category-name')?.value).toBe('')
    expect(document.querySelector('[role="switch"]')?.getAttribute('aria-checked')).toBe('true')
  })
})
