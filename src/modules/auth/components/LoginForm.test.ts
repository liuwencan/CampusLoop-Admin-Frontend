import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { Button, Form, Input, Tabs, message } from 'ant-design-vue'
import { sendPhoneCode, login } from '@/api/auth/auth.api'
import LoginForm from '@/modules/auth/components/LoginForm.vue'

vi.mock('@/api/auth/auth.api', () => ({ sendPhoneCode: vi.fn(), login: vi.fn() }))
const mounted: ReturnType<typeof mount>[] = []
function render() {
  const wrapper = mount(LoginForm, {
    global: { plugins: [createPinia(), Button, Form, Input, Tabs] },
    attachTo: document.body,
  })
  mounted.push(wrapper)
  return wrapper
}
beforeEach(() => {
  sessionStorage.clear()
  vi.mocked(sendPhoneCode).mockReset()
  vi.mocked(login).mockReset()
})
afterEach(() => {
  mounted.forEach((wrapper) => wrapper.unmount())
  mounted.length = 0
  message.destroy()
  vi.useRealTimers()
})

describe('登录表单交互', () => {
  it('无效手机号不能发送；成功发送后倒计时 60 秒，切回原号码保留限流', async () => {
    vi.useFakeTimers()
    vi.mocked(sendPhoneCode).mockResolvedValue()
    const wrapper = render()
    expect(wrapper.text()).not.toContain('注册')
    expect(wrapper.get('.code-button').attributes('disabled')).toBeDefined()
    await wrapper.get('#phone').setValue('13800138000')
    await wrapper.get('.code-button').trigger('click')
    await flushPromises()
    expect(sendPhoneCode).toHaveBeenCalledWith({ phone: '13800138000' })
    expect(wrapper.get('.code-button').text()).toContain('60s')
    await wrapper.get('#phone').setValue('13900139000')
    expect(wrapper.get('.code-button').attributes('disabled')).toBeUndefined()
    await wrapper.get('#phone').setValue('13800138000')
    expect(wrapper.get('.code-button').attributes('disabled')).toBeDefined()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(wrapper.get('.code-button').text()).toBe('获取验证码')
    expect(wrapper.get('.code-button').attributes('disabled')).toBeUndefined()
  })

  it('发送失败后可重试，不启动倒计时', async () => {
    vi.mocked(sendPhoneCode).mockRejectedValue(new Error('发送失败'))
    const wrapper = render()
    await wrapper.get('#phone').setValue('13800138000')
    await wrapper.get('.code-button').trigger('click')
    await flushPromises()
    expect(wrapper.get('.code-button').attributes('disabled')).toBeUndefined()
    expect(wrapper.get('.code-button').text()).toBe('获取验证码')
  })

  it('空表单提交触发校验，不请求登录接口', async () => {
    const wrapper = render()
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(login).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('请输入手机号')
  })

  it('有效短信表单登录成功后发出 success', async () => {
    vi.mocked(login).mockResolvedValue({
      userId: 1,
      token: 'test-token',
      profile: {
        id: 1,
        username: 'admin',
        nickname: '管理员',
        avatarUrl: null,
        role: 'ADMIN',
        accountStatus: 'ACTIVE',
        campusIdentityStatus: 'VERIFIED',
        realIdentityStatus: 'VERIFIED',
      },
    })
    const wrapper = render()
    await wrapper.get('#phone').setValue('13800138000')
    await wrapper.get('#code').setValue('123456')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(login).toHaveBeenCalledWith({
      loginMode: 'PHONE_CODE',
      phone: '13800138000',
      code: '123456',
    })
    expect(wrapper.emitted('success')).toHaveLength(1)
  })

  it('切换密码登录显示密码输入并清除验证码', async () => {
    const wrapper = render()
    await wrapper.get('#code').setValue('123456')
    await wrapper.findAll('[role="tab"]')[1]!.trigger('click')
    expect(wrapper.find('#code').exists()).toBe(false)
    expect(wrapper.get('#password').attributes('type')).toBe('password')
    await wrapper.findAll('[role="tab"]')[0]!.trigger('click')
    expect((wrapper.get('#code').element as HTMLInputElement).value).toBe('')
  })
})
