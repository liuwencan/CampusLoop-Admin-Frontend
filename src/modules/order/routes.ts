import type { RouteRecordRaw } from 'vue-router'
import { ROUTE_NAMES } from '@/shared/constants/app'
export const orderRoutes: RouteRecordRaw[] = [
  {
    path: 'orders',
    name: ROUTE_NAMES.ORDERS,
    component: () => import('@/modules/order/pages/OrderManagementPage.vue'),
    meta: { title: '订单管理', requiresAuth: true, requiresAdmin: true, layout: 'default' },
  },
]
