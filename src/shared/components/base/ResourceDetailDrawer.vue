<script setup lang="ts">
import { ref, watch } from 'vue'
import AccountAvatar from '@/shared/components/base/AccountAvatar.vue'
import type { ResourceDetail } from '@/shared/types/admin'
const props = defineProps<{
  open: boolean
  detail: ResourceDetail | null
  loading: boolean
  error: string
}>()
const emit = defineEmits<{ 'update:open': [open: boolean]; retry: [] }>()
const failedImages = ref<string[]>([])
watch(
  () => props.open,
  () => {
    failedImages.value = []
  },
)
</script>

<template>
  <a-drawer
    :open="open"
    width="min(680px, 100vw)"
    class="resource-detail"
    @close="emit('update:open', false)"
  >
    <template #title>
      <div class="detail-title">
        <AccountAvatar v-if="detail?.avatar" v-bind="detail.avatar" :size="40" />
        {{ detail?.title || '查看详情' }}
      </div>
    </template>
    <a-spin :spinning="loading"
      ><a-alert v-if="error" type="error" show-icon message="详情加载失败" :description="error"
        ><template #action
          ><a-button size="small" @click="emit('retry')">重试</a-button></template
        ></a-alert
      ><template v-if="detail"
        ><section v-for="section in detail.sections" :key="section.title" class="detail-section">
          <h3>{{ section.title }}</h3>
          <dl>
            <template v-for="field in section.fields" :key="field.label"
              ><dt>{{ field.label }}</dt>
              <dd>{{ field.value ?? '—' }}</dd></template
            >
          </dl>
        </section>
        <section v-if="detail.images?.length" class="detail-section">
          <h3>商品图片</h3>
          <a-image-preview-group
            ><div class="detail-image-grid">
              <template v-for="(url, index) in detail.images" :key="`${url}-${index}`"
                ><span v-if="failedImages.includes(url)" class="detail-image-error"
                  >图片加载失败</span
                ><a-image
                  v-else
                  :src="url"
                  :width="100"
                  :height="100"
                  :alt="`商品图片 ${index + 1}`"
                  @error="failedImages.push(url)"
              /></template></div
          ></a-image-preview-group></section></template></a-spin
  ></a-drawer>
</template>

<style scoped>
.detail-title {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
