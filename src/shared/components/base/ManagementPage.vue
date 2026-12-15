<script setup lang="ts">
import { Empty } from 'ant-design-vue'
import type { TableColumnsType } from 'ant-design-vue'

defineProps<{
  listTitle: string
  columns: TableColumnsType
  emptyTitle: string
  emptyDescription: string
}>()
</script>

<template>
  <section class="management-page" :aria-label="listTitle">
    <slot name="content">
      <a-table
        class="management-table"
        :columns="columns"
        :data-source="[]"
        :pagination="false"
        :scroll="{ x: 720 }"
        row-key="id"
        size="middle"
      >
        <template #emptyText
          ><div class="list-empty">
            <a-empty :image="Empty.PRESENTED_IMAGE_SIMPLE"
              ><template #description
                ><strong>{{ emptyTitle }}</strong>
                <p>{{ emptyDescription }}</p></template
              ></a-empty
            >
          </div></template
        >
      </a-table>
    </slot>
  </section>
</template>

<style scoped>
.management-page {
  width: 100%;
  max-width: 1600px;
  margin: 0 auto;
  overflow: hidden;
  border: 1px solid var(--color-line);
  border-radius: 14px;
  background: var(--color-white);
}
.management-table :deep(.ant-table) {
  font-size: 12px;
}
.management-table :deep(.ant-table-thead > tr > th) {
  padding-block: 15px;
  border-top: 1px solid var(--color-line);
  background: var(--color-content);
  color: var(--color-muted);
  font-size: 11px;
  font-weight: 500;
}
.management-table :deep(.ant-table-thead > tr > th:first-child) {
  padding-left: 24px;
}
.management-table :deep(.ant-table-placeholder > td) {
  border-bottom: 0;
}
.management-table :deep(.ant-table-placeholder:hover > td) {
  background: var(--color-white) !important;
}
.list-empty {
  display: grid;
  place-items: center;
  min-height: 360px;
  padding: 40px 20px;
}
.list-empty :deep(.ant-empty-image) {
  height: 66px;
  margin-bottom: 18px;
}
.list-empty strong {
  color: var(--color-ink);
  font-size: 13px;
  font-weight: 500;
}
.list-empty p {
  margin: 8px 0 0;
  color: var(--color-muted);
  font-size: 12px;
}
@media (max-width: 760px) {
  .list-empty {
    min-height: 320px;
  }
}
</style>
