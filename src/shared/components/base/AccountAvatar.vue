<script setup lang="ts">
import { computed } from 'vue'
import { resolveAssetUrl } from '@/shared/utils/asset'

const props = defineProps<{ name: string; url?: string | null; size?: number }>()
const src = computed(() => {
  const value = props.url?.trim()
  if (!value) return undefined
  if (value.startsWith('/') && !value.startsWith('//')) return value
  return resolveAssetUrl(value) || undefined
})
</script>

<template>
  <a-avatar class="account-avatar" :size="size ?? 32" :src="src" alt="">
    {{ Array.from(name.trim())[0] || '用' }}
  </a-avatar>
</template>

<style scoped>
.account-avatar {
  flex-shrink: 0;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-weight: 600;
}
</style>
