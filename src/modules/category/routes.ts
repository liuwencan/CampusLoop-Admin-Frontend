import type { RouteRecordRaw } from 'vue-router'
import { ROUTE_NAMES } from '@/shared/constants/app'

export const categoryRoutes: RouteRecordRaw[] = [
  {
    path: 'categories',
    name: ROUTE_NAMES.CATEGORIES,
    component: () => import('@/modules/category/pages/CategoryManagementPage.vue'),
    meta: { title: '分类管理', requiresAuth: true, requiresAdmin: true, layout: 'default' },
  },
]
