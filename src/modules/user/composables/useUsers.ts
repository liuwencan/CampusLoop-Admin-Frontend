import { computed, ref } from 'vue'
import { message } from 'ant-design-vue'
import { getAdminUser, getAdminUsers, changeUserRole, changeUserStatus } from '@/api/user/user.api'
import { toManagedUser, toUserDetail } from '@/modules/user/user.adapter'
import { canChangeUserRole, canChangeUserStatus } from '@/modules/user/user.permissions'
import type { ManagedUser } from '@/modules/user/types/user.types'
import { useAuthStore } from '@/modules/auth'
import { useAdminList } from '@/shared/composables/useAdminList'
import { useAdminDetail } from '@/shared/composables/useAdminDetail'
import { toPageResult, enumOptions } from '@/shared/utils/admin'
import { ADMIN_REASON_MAX_LENGTH, ROLE_LABELS } from '@/shared/constants/admin'
import type { ActionValues } from '@/shared/types/admin'
import { normalizeError, showError } from '@/services/http/error'

const STATUS_ACTIONS = {
  ACTIVE: { label: '禁用', next: 'DISABLED', hint: '禁用后将立即注销该用户的登录会话。' },
  DISABLED: { label: '启用', next: 'ACTIVE', hint: '启用后该用户需要重新登录。' },
} as const

export function statusAction(user: ManagedUser) {
  return STATUS_ACTIONS[user.status]
}

export function useUsers() {
  const auth = useAuthStore()
  const list = useAdminList(async (query) =>
    toPageResult(await getAdminUsers(query), toManagedUser),
  )
  const detail = useAdminDetail(async (id) => toUserDetail(await getAdminUser(id)))
  const target = ref<ManagedUser | null>(null)
  const action = ref<'status' | 'role'>('status')
  const actionOpen = ref(false)
  const submitting = ref(false)
  const canStatus = (user: ManagedUser) =>
    Object.hasOwn(STATUS_ACTIONS, user.status) && canChangeUserStatus(auth.session?.user, user)
  const canRole = (user: ManagedUser) => canChangeUserRole(auth.session?.user, user)
  const dialog = computed(() => {
    const user = target.value
    const subject = user ? `目标用户：${user.name}（ID ${user.id}）。` : ''
    if (action.value === 'status' && user) {
      const { label, next, hint } = statusAction(user)
      return { title: label + '账号', description: subject + hint, danger: next === 'DISABLED' }
    }
    return {
      title: '修改用户角色',
      description: subject + '角色变更将影响管理端访问权限，请确认目标账号。',
      options: enumOptions({ USER: ROLE_LABELS.USER!, ADMIN: ROLE_LABELS.ADMIN! }).filter(
        (item) => item.value !== user?.role,
      ),
      danger: true,
    }
  })
  function openAction(user: ManagedUser, type: 'status' | 'role'): void {
    if (submitting.value || !(type === 'status' ? canStatus(user) : canRole(user))) return
    target.value = user
    action.value = type
    actionOpen.value = true
  }
  async function submit(values: ActionValues): Promise<void> {
    const user = target.value
    if (!user || !actionOpen.value || submitting.value) return
    submitting.value = true
    try {
      let change: Pick<ManagedUser, 'status'> | Pick<ManagedUser, 'role'>
      if (action.value === 'status') {
        const reason = values.reason.trim()
        if (!canStatus(user) || !reason || reason.length > ADMIN_REASON_MAX_LENGTH) return
        const status = statusAction(user).next
        await changeUserStatus(user.id, { accountStatus: status, reason })
        change = { status }
      } else {
        const role = values.selection
        if (!canRole(user) || (role !== 'USER' && role !== 'ADMIN') || role === user.role) return
        await changeUserRole(user.id, { role })
        change = { role }
      }
      list.rows.value = list.rows.value.map((row) =>
        row.id === user.id ? { ...row, ...change } : row,
      )
      actionOpen.value = false
      void message.success(action.value === 'status' ? '账号状态已更新' : '用户角色已更新')
      await list.load()
    } catch (error) {
      showError(error)
      if (action.value === 'status' && normalizeError(error).status === 409) {
        actionOpen.value = false
        await list.load()
      }
    } finally {
      submitting.value = false
    }
  }
  return {
    list,
    detail,
    target,
    action,
    actionOpen,
    submitting,
    dialog,
    canStatus,
    canRole,
    openAction,
    submit,
  }
}
