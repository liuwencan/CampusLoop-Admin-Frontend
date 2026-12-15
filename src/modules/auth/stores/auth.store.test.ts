import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { login } from '@/api/auth/auth.api'
import type { LoginResponseDto } from '@/api/auth/auth.dto'
import { useAuthStore } from '@/modules/auth/stores/auth.store'
import { SESSION_STORAGE_KEY } from '@/modules/auth/auth.constants'

vi.mock('@/api/auth/auth.api', () => ({ login: vi.fn() }))
const response: LoginResponseDto = {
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
}
const fields = {
  phone: '13800138000',
  code: '123456',
  username: 'unused',
  password: 'unused-password',
}

beforeEach(() => {
  sessionStorage.clear()
  setActivePinia(createPinia())
})

describe('认证状态', () => {
  it('登录成功后适配并持久化，重建 store 可恢复', async () => {
    vi.mocked(login).mockResolvedValue(response)
    const store = useAuthStore()
    await store.signIn('PHONE_CODE', fields)
    expect(login).toHaveBeenCalledWith({
      loginMode: 'PHONE_CODE',
      phone: fields.phone,
      code: fields.code,
    })
    expect(store.isAuthenticated).toBe(true)
    expect(store.session?.user.name).toBe('管理员')
    setActivePinia(createPinia())
    expect(useAuthStore().isAdmin).toBe(true)
    useAuthStore().clearSession()
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull()
  })

  it('普通用户不能建立管理员会话', async () => {
    vi.mocked(login).mockResolvedValue({
      ...response,
      profile: { ...response.profile, role: 'USER' },
    })
    const store = useAuthStore()
    await expect(store.signIn('PHONE_CODE', fields)).rejects.toThrow('暂无管理端访问权限')
    expect(store.isAuthenticated).toBe(false)
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull()
  })

  it('损坏缓存不影响启动', () => {
    sessionStorage.setItem(SESSION_STORAGE_KEY, '{"token":"token","user":{}}')
    expect(useAuthStore().isAuthenticated).toBe(false)
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull()
  })
})
