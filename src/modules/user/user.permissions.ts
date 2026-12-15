import type { ManagedUser } from '@/modules/user/types/user.types'
export function canChangeUserStatus(
  operator: { id: number; role: string } | undefined,
  target: ManagedUser,
): boolean {
  if (
    !operator ||
    operator.id === target.id ||
    target.role === 'SUPER_ADMIN' ||
    target.role === 'AI'
  )
    return false
  return operator.role === 'SUPER_ADMIN' || (operator.role === 'ADMIN' && target.role === 'USER')
}
export function canChangeUserRole(
  operator: { id: number; role: string } | undefined,
  target: ManagedUser,
): boolean {
  return Boolean(
    operator &&
    operator.role === 'SUPER_ADMIN' &&
    operator.id !== target.id &&
    (target.role === 'ADMIN' || target.role === 'USER'),
  )
}
