import type { App } from 'vue'
import {
  Alert,
  Avatar,
  Breadcrumb,
  Button,
  Checkbox,
  ConfigProvider,
  Drawer,
  Empty,
  Form,
  Input,
  Image,
  InputNumber,
  Layout,
  Menu,
  Modal,
  Popconfirm,
  Result,
  Select,
  Switch,
  Spin,
  Table,
  Tabs,
  Tag,
} from 'ant-design-vue'
import { pinia } from '@/store'
import { router } from '@/router'
import { registerGuards } from '@/router/guards'
import { configureHttpSession } from '@/services/http/client'
import { useAuthStore } from '@/modules/auth'
import { ROUTE_NAMES } from '@/shared/constants/app'

export function bootstrap(app: App): void {
  app.use(pinia)
  const auth = useAuthStore(pinia)
  configureHttpSession({
    getToken: () => auth.session?.token ?? null,
    onUnauthorized: () => {
      auth.clearSession()
      void router.replace({
        name: ROUTE_NAMES.LOGIN,
        query: { redirect: router.currentRoute.value.fullPath },
      })
    },
  })
  registerGuards(router, pinia)
  app.use(router)
  for (const component of [
    Alert,
    Avatar,
    Breadcrumb,
    Button,
    Checkbox,
    ConfigProvider,
    Drawer,
    Empty,
    Form,
    Input,
    Image,
    InputNumber,
    Layout,
    Menu,
    Modal,
    Popconfirm,
    Result,
    Select,
    Switch,
    Spin,
    Table,
    Tabs,
    Tag,
  ])
    app.use(component)
}
