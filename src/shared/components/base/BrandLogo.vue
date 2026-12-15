<script setup lang="ts">
import brandMark from '@/assets/mark.svg'

withDefaults(defineProps<{ compact?: boolean }>(), { compact: false })
</script>

<template>
  <div class="brand" :class="{ 'brand--compact': compact }">
    <img class="brand__mark" :src="brandMark" alt="" />
    <div v-if="compact" class="brand__name">循物-管理端</div>
    <div v-else>
      <div class="brand__name">CampusLoop 循物</div>
      <div class="brand__caption">校园二手交易平台 <span>·</span> 管理端</div>
    </div>
  </div>
</template>

<style scoped>
.brand {
  display: flex;
  align-items: center;
  gap: 13px;
}
.brand__mark {
  width: auto;
  height: 42px;
  flex-shrink: 0;
}
.brand__name {
  color: var(--color-ink);
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.3px;
}
.brand__caption {
  margin-top: 4px;
  color: var(--color-muted);
  font-size: 11px;
  letter-spacing: 0.4px;
}
.brand__caption span {
  padding: 0 3px;
}
.brand--compact {
  gap: 10px;
  white-space: nowrap;
}
.brand--compact .brand__mark {
  height: 36px;
}
</style>
