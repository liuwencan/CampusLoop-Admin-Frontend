import { afterEach, describe, expect, it } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { Button, Form, Input, Modal, Select } from 'ant-design-vue'
import AdminActionDialog from '@/shared/components/base/AdminActionDialog.vue'
const wrappers: ReturnType<typeof mount>[] = []
function setup(reasonRequired = true) {
  const wrapper = mount(AdminActionDialog, {
    props: {
      open: false,
      title: '操作',
      submitting: false,
      reasonRequired,
      options: [{ value: 'ACTIVE', label: '恢复正常' }],
    },
    global: { plugins: [Button, Form, Input, Modal, Select] },
    attachTo: document.body,
  })
  wrappers.push(wrapper)
  return wrapper
}
afterEach(() => {
  wrappers.forEach((w) => w.unmount())
  wrappers.length = 0
  document.body.innerHTML = ''
})
describe('管理操作确认', () => {
  it('空原因拦截提交，合法原因连同选项提交', async () => {
    const wrapper = setup()
    await wrapper.setProps({ open: true })
    await flushPromises()
    document.querySelector<HTMLButtonElement>('.ant-modal-footer .ant-btn-primary')!.click()
    await flushPromises()
    expect(wrapper.emitted('submit')).toBeUndefined()
    const input = document.querySelector<HTMLTextAreaElement>('#admin-action-reason')!
    input.value = ' 核实恢复 '
    input.dispatchEvent(new Event('input', { bubbles: true }))
    document.querySelector<HTMLButtonElement>('.ant-modal-footer .ant-btn-primary')!.click()
    await flushPromises()
    expect(wrapper.emitted('submit')?.[0]).toEqual([
      { selection: 'ACTIVE', secondary: '', reason: '核实恢复' },
    ])
  })
  it('无原因字段的角色变更可确认，提交中按钮不可重复提交', async () => {
    const wrapper = setup(false)
    await wrapper.setProps({ open: true })
    await flushPromises()
    expect(document.querySelector('#admin-action-reason')).toBeNull()
    document.querySelector<HTMLButtonElement>('.ant-modal-footer .ant-btn-primary')!.click()
    await flushPromises()
    expect(wrapper.emitted('submit')).toHaveLength(1)
    await wrapper.setProps({ submitting: true })
    document.querySelector<HTMLButtonElement>('.ant-modal-footer .ant-btn-primary')!.click()
    await flushPromises()
    expect(wrapper.emitted('submit')).toHaveLength(1)
  })
})
