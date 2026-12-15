import type { RouteRecordRaw } from 'vue-router'
import { ROUTE_NAMES } from '@/shared/constants/app'
export const dashboardRoutes: RouteRecordRaw[] = [
  {
    path: 'dashboard',
    name: ROUTE_NAMES.DASHBOARD,
    component: () => import('@/modules/dashboard/pages/DashboardPage.vue'),
    meta: { title: '首页看板', requiresAuth: true, requiresAdmin: true, layout: 'default' },
  },
  {
    path: 'trade-statistics',
    name: ROUTE_NAMES.TRADE_STATISTICS,
    component: () => import('@/modules/dashboard/pages/TradeStatisticsPage.vue'),
    meta: { title: '交易数据统计', requiresAuth: true, requiresAdmin: true, layout: 'default' },
  },
]
