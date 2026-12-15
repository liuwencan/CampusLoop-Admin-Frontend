import type { RouteRecordRaw } from 'vue-router'
import { authRoutes } from '@/modules/auth'
import { userRoutes } from '@/modules/user'
import { identityReviewRoutes } from '@/modules/identity-review'
import { productRoutes } from '@/modules/product'
import { categoryRoutes } from '@/modules/category'
import { dashboardRoutes } from '@/modules/dashboard'
import { orderRoutes } from '@/modules/order'
import { reportRoutes } from '@/modules/report'
import { ROUTE_NAMES } from '@/shared/constants/app'

export const routes: RouteRecordRaw[] = [
  ...authRoutes,
  {
    path: '/',
    component: () => import('@/layouts/AdminLayout.vue'),
    redirect: { name: ROUTE_NAMES.DASHBOARD },
    meta: { title: '管理后台', requiresAuth: true, requiresAdmin: true, layout: 'default' },
    children: [
      ...dashboardRoutes,
      ...userRoutes,
      ...identityReviewRoutes,
      ...productRoutes,
      ...categoryRoutes,
      ...orderRoutes,
      ...reportRoutes,
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: ROUTE_NAMES.NOT_FOUND,
    component: () => import('@/app/pages/NotFoundPage.vue'),
    meta: { title: '页面不存在', requiresAuth: false, layout: 'default' },
  },
]
