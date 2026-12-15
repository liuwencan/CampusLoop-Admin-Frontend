import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { Avatar, Button } from 'ant-design-vue'
import { useAuthStore } from '@/modules/auth'
import { authStorage } from '@/modules/auth/stores/auth.storage'
import { registerGuards } from '@/router/guards'
import { routes } from '@/router/routes'
import SidebarAccount from './SidebarAccount.vue'

enableAutoUnmount(afterEach)
afterEach(() => authStorage.write(null))

async function renderAccount(avatarUrl: string | null) {
  authStorage.write({
    token: 'test-token',
    user: { id: 1, name: '系统管理员', username: null, avatarUrl, role: 'ADMIN' },
  })
  const pinia = createPinia()
  const router = createRouter({ history: createMemoryHistory(), routes })
  registerGuards(router, pinia)
  await router.push('/dashboard')
  const wrapper = mount(SidebarAccount, { global: { plugins: [pinia, router, Avatar, Button] } })
  return { wrapper, router, auth: useAuthStore(pinia) }
}

describe('侧栏账号', () => {
  it('展示头像和昵称，头像加载失败后显示昵称首字', async () => {
    const { wrapper } = await renderAccount('/avatar.png')
    expect(wrapper.get('.account-name').text()).toBe('系统管理员')
    expect(wrapper.get('img').attributes('src')).toBe('/avatar.png')
    await wrapper.get('img').trigger('error')
    expect(wrapper.get('.account-avatar').text()).toBe('系')
  })

  it('无头像时显示昵称首字，单击退出即清除会话并返回登录页', async () => {
    const { wrapper, router, auth } = await renderAccount(null)
    expect(wrapper.get('.account-avatar').text()).toBe('系')
    const navigation = new Promise<void>((resolve) => router.afterEach(() => resolve()))
    await wrapper.get('button[aria-label="退出登录"]').trigger('click')
    expect(auth.session).toBeNull()
    expect(authStorage.read()).toBeNull()
    await navigation
    expect(router.currentRoute.value.fullPath).toBe('/login')
  })
})
