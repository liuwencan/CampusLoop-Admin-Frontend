import type { RouteRecordRaw } from 'vue-router'
import { ROUTE_NAMES } from '@/shared/constants/app'
export const reportRoutes: RouteRecordRaw[] = [
  {
    path: 'reports',
    name: ROUTE_NAMES.REPORTS,
    component: () => import('@/modules/report/pages/ReportManagementPage.vue'),
    meta: { title: '举报处理', requiresAuth: true, requiresAdmin: true, layout: 'default' },
  },
]
