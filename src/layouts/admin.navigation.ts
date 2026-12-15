import {
  BarChartOutlined,
  DashboardOutlined,
  FlagOutlined,
  IdcardOutlined,
  ProfileOutlined,
  AppstoreOutlined,
  ShoppingOutlined,
  TeamOutlined,
} from '@ant-design/icons-vue'
import { ROUTE_NAMES } from '@/shared/constants/app'

export const ADMIN_NAVIGATION = [
  { key: ROUTE_NAMES.DASHBOARD, label: '首页看板', icon: DashboardOutlined },
  { key: ROUTE_NAMES.USERS, label: '用户管理', icon: TeamOutlined },
  { key: ROUTE_NAMES.IDENTITY_REVIEWS, label: '认证审核', icon: IdcardOutlined },
  { key: ROUTE_NAMES.PRODUCTS, label: '商品管理', icon: ShoppingOutlined },
  { key: ROUTE_NAMES.CATEGORIES, label: '分类管理', icon: AppstoreOutlined },
  { key: ROUTE_NAMES.ORDERS, label: '订单管理', icon: ProfileOutlined },
  { key: ROUTE_NAMES.REPORTS, label: '举报处理', icon: FlagOutlined },
  { key: ROUTE_NAMES.TRADE_STATISTICS, label: '交易数据统计', icon: BarChartOutlined },
]
