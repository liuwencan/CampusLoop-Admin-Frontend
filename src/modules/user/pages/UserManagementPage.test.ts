import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import Antd, { message } from 'ant-design-vue'
import { getAdminUser, getAdminUsers, changeUserStatus } from '@/api/user/user.api'
import type { AdminUserDto } from '@/api/user/user.dto'
import { useAuthStore } from '@/modules/auth'
import UserManagementPage from './UserManagementPage.vue'

vi.mock('@/api/user/user.api', () => ({
  getAdminUsers: vi.fn(),
  getAdminUser: vi.fn(),
  changeUserStatus: vi.fn(),
  changeUserRole: vi.fn(),
}))

enableAutoUnmount(afterEach)
afterEach(() => {
  message.destroy()
  vi.clearAllMocks()
  document.body.innerHTML = ''
})

const user: AdminUserDto = {
  id: 2,
  username: 'lin',
  nickname: '小林',
  avatarUrl: 'https://example.com/lin.png',
  phone: null,
  role: 'USER',
  accountStatus: 'ACTIVE',
  createdAt: null,
  updatedAt: null,
}

async function renderPage() {
  const pinia = createPinia()
  useAuthStore(pinia).session = {
    token: 'test',
    user: { id: 1, name: '管理员', username: null, avatarUrl: null, role: 'ADMIN' },
  }
  const data: AdminUserDto[] = [
    { ...user },
    { ...user, id: 3, nickname: '小周', avatarUrl: null, accountStatus: 'DISABLED' },
    { ...user, id: 1, role: 'ADMIN' },
  ]
  vi.mocked(getAdminUsers).mockResolvedValue({
    success: true,
    message: null,
    errorCode: null,
    data,
    pageNo: 1,
    pageSize: 20,
    totalCount: 3,
    totalPage: 1,
  })
  vi.mocked(changeUserStatus).mockImplementation(async (id, request) => {
    data.find((row) => row.id === id)!.accountStatus = request.accountStatus
  })
  const wrapper = mount(UserManagementPage, {
    global: { plugins: [pinia, Antd] },
    attachTo: document.body,
  })
  await flushPromises()
  return wrapper
}

describe('用户管理页面', () => {
  it('列表和详情展示头像，空地址和加载失败时显示昵称首字', async () => {
    const wrapper = await renderPage()
    const row = wrapper.get('[data-row-key="2"]')
    expect(row.get('img').attributes('src')).toBe(user.avatarUrl)
    await row.get('img').trigger('error')
    expect(row.get('.account-avatar').text()).toBe('小')
    expect(wrapper.get('[data-row-key="3"] .account-avatar').text()).toBe('小')
    vi.mocked(getAdminUser).mockResolvedValue({
      user,
      campusIdentityStatus: 'UNSUBMITTED',
      realIdentityStatus: 'UNSUBMITTED',
      schoolName: null,
      campusName: null,
      itemCount: 0,
      buyingOrderCount: 0,
      sellingOrderCount: 0,
    })
    await row.get('.table-actions button').trigger('click')
    await flushPromises()
    expect(document.querySelector('.detail-title img')?.getAttribute('src')).toBe(user.avatarUrl)
  })

  it.each([
    [2, '禁用', 'DISABLED', '启用'],
    [3, '启用', 'ACTIVE', '禁用'],
  ] as const)('用户 %i 点击%s后只需填写原因，提交后按钮切换', async (id, label, status, next) => {
    const wrapper = await renderPage()
    expect(wrapper.get('[data-row-key="1"]').findAll('.table-actions button')).toHaveLength(1)
    const row = wrapper.get('[data-row-key="' + id + '"]')
    const button = row.get('.table-actions .ant-btn-default')
    expect(button.text().replace(/\s/g, '')).toBe(label)
    await button.trigger('click')
    await flushPromises()
    expect(document.querySelector('.ant-modal-title')?.textContent).toBe(label + '账号')
    expect(document.querySelector('#admin-action-selection')).toBeNull()
    const input = document.querySelector<HTMLTextAreaElement>('#admin-action-reason')!
    input.value = ' 已核实 '
    input.dispatchEvent(new Event('input', { bubbles: true }))
    document.querySelector<HTMLButtonElement>('.ant-modal-footer .ant-btn-primary')!.click()
    await flushPromises()
    expect(changeUserStatus).toHaveBeenCalledWith(id, { accountStatus: status, reason: '已核实' })
    expect(row.get('.table-actions .ant-btn-default').text().replace(/\s/g, '')).toBe(next)
  })
})
