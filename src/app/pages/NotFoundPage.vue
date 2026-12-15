<script setup lang="ts">
import { ROUTE_NAMES } from '@/shared/constants/app'
</script>

<template>
  <main class="not-found">
    <a-result status="404" title="404" sub-title="你访问的页面不存在"
      ><template #extra
        ><router-link :to="{ name: ROUTE_NAMES.DASHBOARD }"
          ><a-button type="primary">返回首页</a-button></router-link
        ></template
      ></a-result
    >
  </main>
</template>

<style scoped>
.not-found {
  display: grid;
  place-items: center;
  min-height: 100svh;
  padding: 24px;
}
</style>
