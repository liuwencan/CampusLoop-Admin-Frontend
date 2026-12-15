export const APP_NAME = 'CampusLoop 循物'
export const APP_TITLE = `${APP_NAME}管理端`
export const ADMIN_ROLES = ['ADMIN', 'SUPER_ADMIN'] as const
export const ROUTE_NAMES = {
  LOGIN: 'login',
  DASHBOARD: 'dashboard',
  TRADE_STATISTICS: 'trade-statistics',
  ORDERS: 'order-management',
  REPORTS: 'report-management',
  USERS: 'user-management',
  IDENTITY_REVIEWS: 'identity-reviews',
  PRODUCTS: 'product-management',
  PRODUCT_REVIEWS: 'product-reviews',
  CATEGORIES: 'category-management',
  NOT_FOUND: 'not-found',
} as const
