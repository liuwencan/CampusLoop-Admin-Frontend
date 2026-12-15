import { afterEach, describe, expect, it, vi } from 'vitest'
import MockAdapter from 'axios-mock-adapter'
import { configureHttpSession, http } from '@/services/http/client'

const mock = new MockAdapter(http)
afterEach(() => mock.reset())

describe('HTTP 会话', () => {
  it('受保护请求携带 Bearer token', async () => {
    configureHttpSession({ getToken: () => 'test-token', onUnauthorized: vi.fn() })
    mock.onGet('/protected').reply(200, { success: true, data: null })
    await http.get('/protected')
    expect(mock.history.get[0]?.headers?.Authorization).toBe('Bearer test-token')
  })

  it('受保护请求 401 时清除会话，公开登录失败不触发跳转', async () => {
    const onUnauthorized = vi.fn()
    configureHttpSession({ getToken: () => 'test-token', onUnauthorized })
    mock.onPost('/public').reply(401, { success: false, message: '账号或密码错误' })
    await expect(http.post('/public', {}, { publicRequest: true })).rejects.toThrow(
      '账号或密码错误',
    )
    expect(onUnauthorized).not.toHaveBeenCalled()
    mock.onGet('/protected').reply(401, { success: false, message: '请先登录' })
    await expect(http.get('/protected')).rejects.toThrow('请先登录')
    expect(onUnauthorized).toHaveBeenCalledOnce()
  })
})
