import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { mount, flushPromises } from '@vue/test-utils'
import { message } from 'ant-design-vue'
import { getAdminUsers, changeUserStatus } from '@/api/user/user.api'
import type { AdminUserDto } from '@/api/user/user.dto'
import { useAuthStore } from '@/modules/auth'
import { useUsers } from '@/modules/user/composables/useUsers'
import { AppError } from '@/services/http/error'
vi.mock('@/api/user/user.api', () => ({
  getAdminUsers: vi.fn(),
  getAdminUser: vi.fn(),
  changeUserRole: vi.fn(),
  changeUserStatus: vi.fn(),
}))
const row: AdminUserDto = {
  id: 2,
  nickname: '同学',
  username: null,
  avatarUrl: null,
  phone: '13800138000',
  role: 'USER',
  accountStatus: 'ACTIVE',
  createdAt: null,
  updatedAt: null,
}
const wrappers: ReturnType<typeof mount>[] = []
function setup() {
  let state!: ReturnType<typeof useUsers>
  wrappers.push(
    mount(
      defineComponent({
        setup() {
          state = useUsers()
          return () => null
        },
      }),
    ),
  )
  return state
}
beforeEach(() => {
  vi.resetAllMocks()
  sessionStorage.clear()
  setActivePinia(createPinia())
  useAuthStore().session = {
    token: 'test',
    user: { id: 1, name: '管理员', username: null, avatarUrl: null, role: 'ADMIN' },
  }
  vi.mocked(getAdminUsers).mockResolvedValue({
    success: true,
    message: null,
    errorCode: null,
    data: [row],
    pageNo: 1,
    pageSize: 20,
    totalCount: 1,
    totalPage: 1,
  })
})
afterEach(() => {
  wrappers.forEach((w) => w.unmount())
  wrappers.length = 0
  message.destroy()
})
describe('用户状态流程', () => {
  it('停用发送原因且刷新失败保留新状态', async () => {
    const state = setup()
    await flushPromises()
    state.openAction(state.list.rows.value[0]!, 'status')
    vi.mocked(changeUserStatus).mockResolvedValue()
    vi.mocked(getAdminUsers).mockRejectedValue(new Error('刷新失败'))
    await state.submit({ selection: '', secondary: '', reason: '账号异常' })
    expect(changeUserStatus).toHaveBeenCalledWith(2, {
      accountStatus: 'DISABLED',
      reason: '账号异常',
    })
    expect(state.list.rows.value[0]?.status).toBe('DISABLED')
    expect(state.actionOpen.value).toBe(false)
  })
  it('启用时校验原因，网络失败保留弹窗和原状态，可重试', async () => {
    const state = setup()
    await flushPromises()
    const disabled = { ...state.list.rows.value[0]!, status: 'DISABLED' } as const
    state.list.rows.value = [disabled]
    state.openAction(disabled, 'status')
    const values = { selection: '', secondary: '', reason: ' 已核实 ' }
    for (const reason of ['  ', '字'.repeat(501)]) await state.submit({ ...values, reason })
    expect(changeUserStatus).not.toHaveBeenCalled()
    vi.mocked(changeUserStatus).mockRejectedValueOnce(new Error('网络异常'))
    await state.submit(values)
    expect(state.actionOpen.value).toBe(true)
    expect(state.list.rows.value[0]?.status).toBe('DISABLED')
    await state.submit(values)
    expect(changeUserStatus).toHaveBeenLastCalledWith(2, {
      accountStatus: 'ACTIVE',
      reason: '已核实',
    })
    expect(state.list.rows.value[0]?.status).toBe('ACTIVE')
    expect(state.actionOpen.value).toBe(false)
  })
  it('并发变更冲突后关闭旧弹窗并重新读取列表', async () => {
    const state = setup()
    await flushPromises()
    state.openAction(state.list.rows.value[0]!, 'status')
    vi.mocked(changeUserStatus).mockRejectedValueOnce(new AppError('状态已变化', null, 409))
    await state.submit({ selection: '', secondary: '', reason: '账号异常' })
    expect(getAdminUsers).toHaveBeenCalledTimes(2)
    expect(state.actionOpen.value).toBe(false)
  })
  it('当前用户及受保护角色不会打开修改入口', async () => {
    const state = setup()
    await flushPromises()
    const user = state.list.rows.value[0]!
    state.openAction({ ...user, id: 1 }, 'status')
    expect(state.actionOpen.value).toBe(false)
    state.openAction({ ...user, role: 'ADMIN' }, 'status')
    expect(state.actionOpen.value).toBe(false)
    state.openAction(user, 'role')
    expect(state.actionOpen.value).toBe(false)
  })
})
