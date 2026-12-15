import type { LoginMode } from '@/modules/auth/types/auth.types'

export const LOGIN_TABS: { key: LoginMode; label: string }[] = [
  { key: 'PHONE_CODE', label: '短信登录' },
  { key: 'PHONE_PASSWORD', label: '手机密码登录' },
  { key: 'USERNAME_PASSWORD', label: '用户名登录' },
]
export const PHONE_PATTERN = /^1[3-9]\d{9}$/
export const CODE_PATTERN = /^\d{6}$/
export const CODE_COOLDOWN_SECONDS = 60
export const SESSION_STORAGE_KEY = 'campusloop-admin-session'
