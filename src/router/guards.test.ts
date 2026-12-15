import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { routes } from '@/router/routes'
import { getSafeRedirect, registerGuards } from '@/router/guards'
import { useAuthStore } from '@/modules/auth'

beforeEach(() => sessionStorage.clear())

function setup() {
  const pinia = createPinia()
  const router = createRouter({ history: createMemoryHistory(), routes })
  registerGuards(router, pinia)
  return { router, auth: useAuthStore(pinia) }
}

describe('路由鉴权', () => {
  it('未登录访问首页跳转登录并记录回跳地址', async () => {
    const { router } = setup()
    await router.push('/')
    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.query.redirect).toBe('/dashboard')
    expect(document.title).toContain('登录')
  })

  it('已登录管理员跳过登录页', async () => {
    const { router, auth } = setup()
    auth.session = {
      token: 'test-token',
      user: { id: 1, name: '管理员', username: null, avatarUrl: null, role: 'SUPER_ADMIN' },
    }
    await router.push('/login')
    expect(router.currentRoute.value.name).toBe('dashboard')
  })

  it('管理员可切换管理页面，保留嵌套布局及页面标题', async () => {
    const { router, auth } = setup()
    auth.session = {
      token: 'test-token',
      user: { id: 1, name: '管理员', username: null, avatarUrl: null, role: 'ADMIN' },
    }
    await router.push('/users')
    expect(router.currentRoute.value.name).toBe('user-management')
    await router.push('/identity-reviews')
    expect(router.currentRoute.value.name).toBe('identity-reviews')
    expect(router.currentRoute.value.meta.requiresAdmin).toBe(true)
    expect(document.title).toContain('认证审核')
    await router.push('/products')
    expect(router.currentRoute.value.name).toBe('product-management')
    expect(router.currentRoute.value.matched).toHaveLength(2)
    expect(document.title).toContain('商品管理')
    await router.push('/product-reviews')
    expect(router.currentRoute.value.fullPath).toBe('/products?status=PENDING_REVIEW')
    expect(document.title).toContain('商品管理')
  })

  it.each([
    '/identity-reviews',
    '/products',
    '/categories',
    '/products?status=PENDING_REVIEW',
    '/dashboard',
    '/trade-statistics',
    '/orders',
    '/reports',
  ])('未登录访问 %s 需先登录并保留目的页面', async (path) => {
    const { router } = setup()
    await router.push(path)
    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.query.redirect).toBe(path)
    expect(getSafeRedirect(router, path)).toBe(path)
  })

  it('旧审核地址未登录时保留待审核筛选作为回跳目标', async () => {
    const { router } = setup()
    await router.push('/product-reviews')
    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.query.redirect).toBe('/products?status=PENDING_REVIEW')
  })

  it.each(['https://example.com', '//example.com', '/\\example.com', '/login', '/missing'])(
    '拒绝不合法回跳地址 %s',
    (path) => {
      expect(getSafeRedirect(setup().router, path)).toBe('/')
    },
  )
})
