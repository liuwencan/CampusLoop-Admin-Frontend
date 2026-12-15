import { afterEach, describe, expect, it } from 'vitest'
import MockAdapter from 'axios-mock-adapter'
import { http } from '@/services/http/client'
import { login, sendPhoneCode } from '@/api/auth/auth.api'

const mock = new MockAdapter(http)
afterEach(() => mock.reset())

describe('认证接口契约', () => {
  it.each([
    { loginMode: 'PHONE_CODE', phone: '13800138000', code: '123456' } as const,
    { loginMode: 'PHONE_PASSWORD', phone: '13800138000', password: 'password123' } as const,
    { loginMode: 'USERNAME_PASSWORD', username: 'admin', password: 'password123' } as const,
  ])('仅发送 $loginMode 对应字段', async (request) => {
    const data = { token: 'test-token', userId: 1, profile: { role: 'ADMIN' } }
    mock
      .onPost('/api/business/auth/login', request)
      .reply(200, { success: true, message: null, errorCode: null, data })
    expect(await login(request)).toEqual(data)
    expect(JSON.parse(mock.history.post[0]!.data as string)).toEqual(request)
    expect(mock.history.post[0]?.headers?.Authorization).toBeUndefined()
  })

  it('发送验证码接受 data:null', async () => {
    mock
      .onPost('/api/business/auth/phone-code', { phone: '13800138000' })
      .reply(200, { success: true, data: null })
    await expect(sendPhoneCode({ phone: '13800138000' })).resolves.toBeUndefined()
  })

  it('显示后端验证码过期错误', async () => {
    mock.onPost('/api/business/auth/login').reply(400, {
      success: false,
      errorCode: 'PHONE_CODE_INVALID',
      message: '验证码错误或已过期',
      data: null,
    })
    await expect(
      login({ loginMode: 'PHONE_CODE', phone: '13800138000', code: '123456' }),
    ).rejects.toMatchObject({
      message: '验证码错误或已过期',
      code: 'PHONE_CODE_INVALID',
      status: 400,
    })
  })

  it('HTTP 200 业务失败也会拒绝', async () => {
    mock.onPost('/api/business/auth/phone-code').reply(200, {
      success: false,
      message: '发送过于频繁',
      errorCode: 'RATE_LIMITED',
      data: null,
    })
    await expect(sendPhoneCode({ phone: '13800138000' })).rejects.toThrow('发送过于频繁')
  })

  it('网络故障有统一提示', async () => {
    mock.onPost('/api/business/auth/phone-code').networkError()
    await expect(sendPhoneCode({ phone: '13800138000' })).rejects.toThrow('暂时无法连接服务')
  })
})
