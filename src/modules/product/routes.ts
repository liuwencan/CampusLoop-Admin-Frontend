import type { RouteRecordRaw } from 'vue-router'
import { ROUTE_NAMES } from '@/shared/constants/app'

export const productRoutes: RouteRecordRaw[] = [
  {
    path: 'product-reviews',
    name: ROUTE_NAMES.PRODUCT_REVIEWS,
    redirect: { name: ROUTE_NAMES.PRODUCTS, query: { status: 'PENDING_REVIEW' } },
  },
  {
    path: 'products',
    name: ROUTE_NAMES.PRODUCTS,
    component: () => import('@/modules/product/pages/ProductManagementPage.vue'),
    meta: { title: '商品管理', requiresAuth: true, requiresAdmin: true, layout: 'default' },
  },
]
