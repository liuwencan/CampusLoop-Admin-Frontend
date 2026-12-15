import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import Antd, { message } from 'ant-design-vue'
import MockAdapter from 'axios-mock-adapter'
import { http } from '@/services/http/client'
import IdentityReviewPage from './IdentityReviewPage.vue'

const mock = new MockAdapter(http)
const campusUrl = '/api/admin/campus-identity-verifications'
const realUrl = '/api/admin/identity-verifications'
const campus = {
  id: 70001,
  userId: 10001,
  status: 'PENDING',
  studentNumber: '001230',
  realName: '林同学',
  schoolName: '测试大学',
  campusName: '北校区',
  reviewReason: null,
}
const real = {
  id: 70002,
  userId: 10001,
  status: 'PENDING',
  maskedIdNumber: '**************1234',
  reviewReason: null,
}

enableAutoUnmount(afterEach)
afterEach(() => {
  mock.reset()
  message.destroy()
  document.body.innerHTML = ''
})

async function renderPage() {
  const wrapper = mount(IdentityReviewPage, {
    global: { plugins: [Antd] },
    attachTo: document.body,
  })
  await flushPromises()
  return wrapper
}

async function submit(reason: string) {
  const input = document.querySelector<HTMLTextAreaElement>('#admin-action-reason')!
  input.value = reason
  input.dispatchEvent(new Event('input', { bubbles: true }))
  document.querySelector<HTMLButtonElement>('.ant-modal-footer .ant-btn-primary')!.click()
  await flushPromises()
}

describe('认证审核', () => {
  it('默认只加载待审校园资料，切换到实名后显示第三方核验说明', async () => {
    mock
      .onGet(campusUrl)
      .reply(200, { success: true, data: [campus, { ...campus, id: 70003, status: 'VERIFIED' }] })
    mock.onGet(realUrl).reply(200, { success: true, data: [] })
    const wrapper = await renderPage()
    expect(mock.history.get).toHaveLength(1)
    expect(mock.history.get[0]?.params).toBeUndefined()
    expect(wrapper.findAll('[data-row-key]')).toHaveLength(1)
    for (const value of ['70001', '10001', '001230', '林同学', '测试大学', '北校区'])
      expect(wrapper.text()).toContain(value)
    expect(wrapper.find('.ant-pagination').exists()).toBe(false)
    await wrapper.findAll('[role="tab"]')[1].trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('第三方核验')
    expect(wrapper.text()).not.toContain('林同学')
    expect(mock.history.get[1]?.params).toBeUndefined()
  })

  it.each([
    [campusUrl, 'approve', campus, '通过', 'VERIFIED'],
    [campusUrl, 'reject', campus, '驳回', 'REJECTED'],
    [realUrl, 'approve', real, '通过', 'VERIFIED'],
    [realUrl, 'reject', real, '驳回', 'REJECTED'],
  ] as const)(
    '%s 执行 %s 时使用申请 ID 并移除已处理行',
    async (url, action, row, label, status) => {
      mock.onGet(campusUrl).reply(200, { success: true, data: [campus] })
      mock.onGet(realUrl).reply(200, { success: true, data: [real] })
      mock
        .onPost(url + '/' + row.id + '/' + action, { reason: '已核对' })
        .reply(200, { success: true, data: { ...row, status } })
      const wrapper = await renderPage()
      if (url === realUrl) {
        await wrapper.findAll('[role="tab"]')[1].trigger('click')
        await flushPromises()
        expect(wrapper.text()).toContain(real.maskedIdNumber)
      }
      await wrapper.get('[aria-label="' + label + '申请 ' + row.id + '"]').trigger('click')
      await flushPromises()
      expect(document.querySelector('.action-description')?.textContent).toContain('#' + row.id)
      await submit('   ')
      expect(mock.history.post).toHaveLength(0)
      await submit(' 已核对 ')
      expect(mock.history.post).toHaveLength(1)
      expect(wrapper.find('[data-row-key]').exists()).toBe(false)
      expect(wrapper.text()).toContain('暂无待审核')
    },
  )

  it('粘贴超过 500 字的意见时限长后提交', async () => {
    mock.onGet(campusUrl).reply(200, { success: true, data: [campus] })
    mock.onPost().reply(200, { success: true, data: { ...campus, status: 'VERIFIED' } })
    const wrapper = await renderPage()
    await wrapper.get('[aria-label="通过申请 70001"]').trigger('click')
    await flushPromises()
    await submit('审'.repeat(501))
    expect(JSON.parse(mock.history.post[0].data)).toEqual({ reason: '审'.repeat(500) })
  })

  it('网络异常保留意见，重试遇到冲突时刷新待审列表', async () => {
    mock
      .onGet(campusUrl)
      .replyOnce(200, { success: true, data: [campus] })
      .onGet(campusUrl)
      .reply(200, { success: true, data: [] })
    mock
      .onPost()
      .networkErrorOnce()
      .onPost()
      .reply(409, { success: false, errorCode: 'RESOURCE_CONFLICT', message: '资料已更新' })
    const wrapper = await renderPage()
    await wrapper.get('[aria-label="驳回申请 70001"]').trigger('click')
    await flushPromises()
    await submit('学校信息不符')
    expect(document.querySelector<HTMLTextAreaElement>('#admin-action-reason')?.value).toBe(
      '学校信息不符',
    )
    expect(wrapper.find('[data-row-key]').exists()).toBe(true)
    await submit('学校信息不符')
    expect(mock.history.get).toHaveLength(2)
    expect(wrapper.text()).toContain('暂无待审核')
  })
})
