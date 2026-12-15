import type { RouteRecordRaw } from 'vue-router'
import { ROUTE_NAMES } from '@/shared/constants/app'

export const identityReviewRoutes: RouteRecordRaw[] = [
  {
    path: 'identity-reviews',
    name: ROUTE_NAMES.IDENTITY_REVIEWS,
    component: () => import('@/modules/identity-review/pages/IdentityReviewPage.vue'),
    meta: { title: '认证审核', requiresAuth: true, requiresAdmin: true, layout: 'default' },
  },
]
