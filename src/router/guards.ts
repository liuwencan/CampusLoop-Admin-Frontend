import type { Pinia } from 'pinia'
import type { Router } from 'vue-router'
import { useAuthStore } from '@/modules/auth'
import { APP_TITLE, ROUTE_NAMES } from '@/shared/constants/app'

export function registerGuards(router: Router, pinia: Pinia): void {
  router.beforeEach((to) => {
    const auth = useAuthStore(pinia)
    if (
      to.meta.requiresAuth &&
      (!auth.isAuthenticated || (to.meta.requiresAdmin && !auth.isAdmin))
    ) {
      return { name: ROUTE_NAMES.LOGIN, query: { redirect: to.fullPath } }
    }
    if (to.name === ROUTE_NAMES.LOGIN && auth.isAuthenticated && auth.isAdmin)
      return { name: ROUTE_NAMES.DASHBOARD }
    return true
  })
  router.afterEach((to) => {
    document.title = `${to.meta.title} · ${APP_TITLE}`
  })
}

export function getSafeRedirect(router: Router, redirect: unknown): string {
  if (
    typeof redirect !== 'string' ||
    !redirect.startsWith('/') ||
    redirect.startsWith('//') ||
    redirect.includes('\\')
  )
    return '/'
  const target = router.resolve(redirect)
  return target.name === ROUTE_NAMES.LOGIN ||
    target.name === ROUTE_NAMES.NOT_FOUND ||
    !target.matched.length
    ? '/'
    : target.fullPath
}
