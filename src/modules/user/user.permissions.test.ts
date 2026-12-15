import { describe, expect, it } from 'vitest'
import { canChangeUserRole, canChangeUserStatus } from '@/modules/user/user.permissions'
import type { ManagedUser } from '@/modules/user/types/user.types'
const target: ManagedUser = {
  id: 2,
  name: '同学',
  username: null,
  avatarUrl: null,
  phone: null,
  role: 'USER',
  status: 'ACTIVE',
  createdAt: null,
}
describe('用户管理权限', () => {
  it('管理员仅可变更普通用户，不能修改自己或受保护角色', () => {
    const operator = { id: 1, role: 'ADMIN' }
    expect(canChangeUserStatus(operator, target)).toBe(true)
    for (const role of ['ADMIN', 'SUPER_ADMIN', 'AI'] as const)
      expect(canChangeUserStatus(operator, { ...target, role })).toBe(false)
    expect(canChangeUserStatus(operator, { ...target, id: 1 })).toBe(false)
    expect(canChangeUserRole(operator, target)).toBe(false)
  })
  it('超级管理员可管理其他普通管理员，但不能操作超级管理员和 AI', () => {
    const operator = { id: 1, role: 'SUPER_ADMIN' }
    expect(canChangeUserStatus(operator, { ...target, role: 'ADMIN' })).toBe(true)
    expect(canChangeUserRole(operator, { ...target, role: 'ADMIN' })).toBe(true)
    for (const role of ['SUPER_ADMIN', 'AI'] as const)
      expect(canChangeUserRole(operator, { ...target, role })).toBe(false)
  })
})
