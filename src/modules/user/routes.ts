import type { RouteRecordRaw } from 'vue-router'
import { ROUTE_NAMES } from '@/shared/constants/app'

export const userRoutes: RouteRecordRaw[] = [
  {
    path: 'users',
    name: ROUTE_NAMES.USERS,
    component: () => import('@/modules/user/pages/UserManagementPage.vue'),
    meta: { title: '用户管理', requiresAuth: true, requiresAdmin: true, layout: 'default' },
  },
]
