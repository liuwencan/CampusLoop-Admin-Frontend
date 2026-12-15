<script setup lang="ts">
import ManagementPage from '@/shared/components/base/ManagementPage.vue'
import IdentityReviewQueue from '../components/IdentityReviewQueue.vue'

const tabs = [
  { kind: 'campus', title: '校园认证' },
  { kind: 'real', title: '实名认证' },
] as const
</script>

<template>
  <ManagementPage
    list-title="认证审核"
    :columns="[]"
    empty-title="暂无待审核申请"
    empty-description=""
  >
    <template #content>
      <a-tabs
        class="review-tabs"
        default-active-key="campus"
        destroy-inactive-tab-pane
        :animated="false"
      >
        <a-tab-pane v-for="tab in tabs" :key="tab.kind" :tab="tab.title">
          <IdentityReviewQueue :kind="tab.kind" :title="tab.title" />
        </a-tab-pane>
      </a-tabs>
    </template>
  </ManagementPage>
</template>

<style scoped>
.review-tabs :deep(.ant-tabs-nav) {
  margin: 0;
  padding: 6px 24px 0;
}
@media (max-width: 760px) {
  .review-tabs :deep(.ant-tabs-nav) {
    padding-inline: 16px;
  }
}
</style>
