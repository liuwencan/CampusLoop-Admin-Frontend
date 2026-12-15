import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { login } from '@/api/auth/auth.api'
import { AppError } from '@/services/http/error'
import { ADMIN_ROLES } from '@/shared/constants/app'
import { authStorage } from '@/modules/auth/stores/auth.storage'
import { toAuthSession, toLoginRequest } from '@/modules/auth/auth.adapter'
import type { AuthSession, LoginFields, LoginMode } from '@/modules/auth/types/auth.types'

export const useAuthStore = defineStore('auth', () => {
  const session = ref<AuthSession | null>(authStorage.read())
  const isAuthenticated = computed(() => Boolean(session.value?.token))
  const isAdmin = computed(() => ADMIN_ROLES.some((role) => role === session.value?.user.role))

  async function signIn(mode: LoginMode, fields: LoginFields): Promise<void> {
    const result = await login(toLoginRequest(mode, fields))
    if (!ADMIN_ROLES.some((role) => role === result.profile.role)) {
      throw new AppError('此账号暂无管理端访问权限，请使用管理员账号登录', 'ADMIN_ACCESS_REQUIRED')
    }
    if (!result.token) throw new AppError('登录令牌为空，请稍后重试')
    session.value = toAuthSession(result)
    authStorage.write(session.value)
  }

  function clearSession(): void {
    session.value = null
    authStorage.write(null)
  }

  return { session, isAuthenticated, isAdmin, signIn, clearSession }
})
