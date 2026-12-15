<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { HomeOutlined, MenuOutlined } from '@ant-design/icons-vue'
import BrandLogo from '@/shared/components/base/BrandLogo.vue'
import { ADMIN_NAVIGATION } from '@/layouts/admin.navigation'
import SidebarAccount from '@/layouts/SidebarAccount.vue'
import { ROUTE_NAMES } from '@/shared/constants/app'

const route = useRoute()
const mobileNavigationOpen = ref(false)
const selectedKeys = computed(() => [String(route.name)])

watch(
  () => route.fullPath,
  () => {
    mobileNavigationOpen.value = false
  },
)
</script>

<template>
  <a-layout class="admin-layout">
    <a-layout-sider class="admin-sidebar" :width="216" theme="light" aria-label="管理端侧边栏">
      <router-link class="sidebar-brand" :to="{ name: ROUTE_NAMES.DASHBOARD }"
        ><BrandLogo compact
      /></router-link>
      <div class="sidebar-section-label">工作空间</div>
      <nav aria-label="管理菜单">
        <a-menu class="sidebar-menu" mode="inline" :selected-keys="selectedKeys">
          <a-menu-item v-for="item in ADMIN_NAVIGATION" :key="item.key">
            <template #icon><component :is="item.icon" /></template>
            <router-link
              :to="{ name: item.key }"
              :aria-current="route.name === item.key ? 'page' : undefined"
              >{{ item.label }}</router-link
            >
          </a-menu-item>
        </a-menu>
      </nav>
      <SidebarAccount class="sidebar-bottom" />
    </a-layout-sider>

    <a-layout class="admin-main">
      <a-layout-header class="admin-header">
        <div class="header-leading">
          <a-button
            class="mobile-menu-button"
            type="text"
            aria-label="打开管理菜单"
            @click="mobileNavigationOpen = true"
            ><MenuOutlined
          /></a-button>
          <a-breadcrumb
            ><a-breadcrumb-item
              ><HomeOutlined /><span class="breadcrumb-home">管理后台</span></a-breadcrumb-item
            ><a-breadcrumb-item>{{ route.meta.title }}</a-breadcrumb-item></a-breadcrumb
          >
        </div>
      </a-layout-header>
      <a-layout-content class="admin-content"><router-view /></a-layout-content>
      <a-layout-footer class="admin-footer"
        >CampusLoop 循物 <span>·</span> 连接校园，让价值循环</a-layout-footer
      >
    </a-layout>

    <a-drawer v-model:open="mobileNavigationOpen" title="管理菜单" placement="left" :width="264">
      <BrandLogo compact />
      <a-menu
        class="drawer-menu"
        mode="inline"
        :selected-keys="selectedKeys"
        aria-label="移动端管理菜单"
      >
        <a-menu-item v-for="item in ADMIN_NAVIGATION" :key="item.key"
          ><template #icon><component :is="item.icon" /></template
          ><router-link :to="{ name: item.key }" @click="mobileNavigationOpen = false">{{
            item.label
          }}</router-link></a-menu-item
        >
      </a-menu>
      <template #footer><SidebarAccount /></template>
    </a-drawer>
  </a-layout>
</template>

<style scoped>
.admin-layout {
  min-height: 100svh;
  background: var(--color-white);
}
.admin-sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 30;
  height: 100svh;
  border-right: 1px solid var(--color-line);
  background: var(--color-sidebar);
}
.admin-sidebar :deep(.ant-layout-sider-children) {
  display: flex;
  flex-direction: column;
}
.admin-sidebar nav {
  min-height: 0;
  overflow-y: auto;
  flex-shrink: 1;
}
.sidebar-brand,
.sidebar-section-label,
.sidebar-bottom {
  flex-shrink: 0;
}
.sidebar-brand {
  display: block;
  margin: 25px 20px 0;
  text-decoration: none;
}
.sidebar-section-label {
  margin: 42px 25px 12px;
  color: var(--color-subtle);
  font-size: 11px;
  letter-spacing: 1px;
}
.sidebar-menu.ant-menu {
  border-inline-end: 0;
  padding: 0 10px;
  background: transparent;
}
.sidebar-menu :deep(.ant-menu-item) {
  width: 100%;
  height: 44px;
  margin: 4px 0;
  padding-inline: 16px !important;
  border-radius: 8px;
  color: var(--color-muted);
  font-size: 13px;
}
.sidebar-menu :deep(.ant-menu-item-selected) {
  color: var(--color-primary);
  background: var(--color-primary-soft);
  font-weight: 600;
}
.sidebar-menu :deep(.ant-menu-item .anticon) {
  font-size: 17px;
}
.sidebar-menu :deep(.ant-menu-item a::before) {
  border-radius: 8px;
}
.sidebar-bottom {
  margin-top: auto;
  padding: 16px 18px;
  border-top: 1px solid var(--color-line);
}
.admin-main {
  min-width: 0;
  min-height: 100svh;
  margin-left: 216px;
  background: var(--color-white);
}
.admin-header {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  height: 72px;
  padding: 0 32px;
  border-bottom: 1px solid var(--color-line);
  background: var(--color-white);
  line-height: normal;
}
.header-leading {
  display: flex;
  align-items: center;
  min-width: 0;
}
.header-leading :deep(.ant-breadcrumb) {
  font-size: 12px;
}
.breadcrumb-home {
  margin-left: 8px;
}
.admin-content {
  min-width: 0;
  padding: 32px;
}
.admin-footer {
  padding: 24px 32px;
  background: transparent;
  color: var(--color-subtle);
  font-size: 11px;
  text-align: center;
}
.admin-footer span {
  margin: 0 8px;
}
.mobile-menu-button {
  display: none;
}
.drawer-menu {
  margin-top: 28px;
  border-inline-end: 0;
}
@media (min-width: 1600px) {
  .admin-content {
    padding: 36px 40px;
  }
  .admin-header {
    padding-inline: 40px;
  }
}
@media (max-width: 760px) {
  .admin-sidebar {
    display: none;
  }
  .admin-main {
    margin-left: 0;
  }
  .admin-header {
    height: 64px;
    padding: 0 16px;
  }
  .mobile-menu-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    margin-right: 8px;
    padding: 0;
  }
  .breadcrumb-home {
    display: none;
  }
  .admin-content {
    padding: 24px 16px;
  }
  .admin-footer {
    padding: 18px 16px;
    font-size: 10px;
  }
}
</style>
