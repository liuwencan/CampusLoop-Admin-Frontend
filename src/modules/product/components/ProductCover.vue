<script setup lang="ts">
import { ref } from 'vue'
import { PictureOutlined } from '@ant-design/icons-vue'

defineProps<{ src?: string; title: string }>()
const failed = ref(false)
</script>

<template>
  <div class="product-cover">
    <a-image
      v-if="src && !failed"
      :src="src"
      :alt="title + ' 主图'"
      :width="52"
      :height="52"
      @error="failed = true"
    />
    <span
      v-else
      class="cover-placeholder"
      role="img"
      :aria-label="src ? '主图加载失败' : '暂无主图'"
    >
      <PictureOutlined />
    </span>
  </div>
</template>

<style scoped>
.product-cover {
  width: 52px;
  height: 52px;
  margin-inline: auto;
  overflow: hidden;
  border-radius: 8px;
  background: var(--color-content);
}
.product-cover :deep(.ant-image-img) {
  object-fit: cover;
}
.cover-placeholder {
  display: grid;
  height: 100%;
  place-items: center;
  color: var(--color-subtle);
  font-size: 20px;
}
</style>
