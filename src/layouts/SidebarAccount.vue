<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { LogoutOutlined } from '@ant-design/icons-vue'
import { useAuthStore } from '@/modules/auth'
import AccountAvatar from '@/shared/components/base/AccountAvatar.vue'
import { ROUTE_NAMES } from '@/shared/constants/app'

const auth = useAuthStore()
const router = useRouter()
const displayName = computed(() => auth.session?.user.name.trim() || '管理员')

function logout(): void {
  auth.clearSession()
  void router.replace({ name: ROUTE_NAMES.LOGIN })
}
</script>

<template>
  <div class="sidebar-account">
    <AccountAvatar :name="displayName" :url="auth.session?.user.avatarUrl" />
    <span class="account-name" :title="displayName">{{ displayName }}</span>
    <a-button
      class="logout-button"
      type="text"
      danger
      size="small"
      title="退出登录"
      aria-label="退出登录"
      @click="logout"
    >
      <template #icon><LogoutOutlined /></template>
    </a-button>
  </div>
</template>

<style scoped>
.sidebar-account {
  display: flex;
  align-items: center;
  gap: 10px;
}
.account-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: var(--color-ink);
  font-size: 13px;
  font-weight: 500;
}
.logout-button.ant-btn {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  font-size: 16px;
}
</style>
