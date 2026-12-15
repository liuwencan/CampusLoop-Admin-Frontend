import type { RouteRecordRaw } from 'vue-router'
import { ROUTE_NAMES } from '@/shared/constants/app'

export const authRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: ROUTE_NAMES.LOGIN,
    component: () => import('@/modules/auth/pages/LoginPage.vue'),
    meta: { title: '登录', requiresAuth: false, layout: 'auth' },
  },
]
