import type { AuthSession } from '@/modules/auth/types/auth.types'
import { SESSION_STORAGE_KEY } from '@/modules/auth/auth.constants'
import { ADMIN_ROLES } from '@/shared/constants/app'

function isSession(value: unknown): value is AuthSession {
  if (typeof value !== 'object' || value === null || !('token' in value) || !('user' in value))
    return false
  const user = value.user
  return (
    typeof value.token === 'string' &&
    value.token.length > 0 &&
    typeof user === 'object' &&
    user !== null &&
    'id' in user &&
    typeof user.id === 'number' &&
    'name' in user &&
    typeof user.name === 'string' &&
    'username' in user &&
    (user.username === null || typeof user.username === 'string') &&
    'avatarUrl' in user &&
    (user.avatarUrl === null || typeof user.avatarUrl === 'string') &&
    'role' in user &&
    ADMIN_ROLES.some((role) => role === user.role)
  )
}

export const authStorage = {
  read(): AuthSession | null {
    try {
      const raw = sessionStorage.getItem(SESSION_STORAGE_KEY)
      if (!raw) return null
      const value: unknown = JSON.parse(raw)
      if (isSession(value)) return value
      sessionStorage.removeItem(SESSION_STORAGE_KEY)
    } catch {
      /* Storage may be unavailable; continue with an in-memory session. */
    }
    return null
  },
  write(session: AuthSession | null): void {
    try {
      if (session) sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
      else sessionStorage.removeItem(SESSION_STORAGE_KEY)
    } catch {
      /* Do not prevent login when browser storage is unavailable. */
    }
  },
}
