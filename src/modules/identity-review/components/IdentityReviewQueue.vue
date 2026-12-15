<script setup lang="ts">
import { computed } from 'vue'
import { ReloadOutlined } from '@ant-design/icons-vue'
import { Empty, Grid } from 'ant-design-vue'
import type { TableColumnsType } from 'ant-design-vue'
import AdminActionDialog from '@/shared/components/base/AdminActionDialog.vue'
import { useIdentityReviews } from '../composables/useIdentityReviews'
import type { PendingApplication, ReviewKind } from '../types/identity-review.types'

const props = defineProps<{ kind: ReviewKind; title: string }>()
const {
  rows,
  loading,
  loadError,
  load,
  target,
  decision,
  submitting,
  reviewOpen,
  openReview,
  submitReview,
} = useIdentityReviews(props.kind)
const screens = Grid.useBreakpoint()
const fields: TableColumnsType<PendingApplication> =
  props.kind === 'campus'
    ? [
        { title: '姓名', dataIndex: 'name', width: 110 },
        { title: '学号', dataIndex: 'studentNumber', width: 150 },
        { title: '学校', dataIndex: 'school' },
        { title: '校区', dataIndex: 'campus', width: 145 },
      ]
    : [{ title: '身份证号（已脱敏）', dataIndex: 'maskedIdNumber' }]
const columns = computed<TableColumnsType<PendingApplication>>(() => {
  const actions = { title: '操作', key: 'actions', align: 'right' } as const
  if (screens.value.xs) {
    return [
      { title: '申请资料', key: 'summary' },
      { ...actions, width: 80 },
    ]
  }
  return [
    { title: '申请 ID', dataIndex: 'applicationId', width: 110 },
    { title: '用户 ID', dataIndex: 'userId', width: 105 },
    ...fields,
    { ...actions, width: 125, fixed: 'right' },
  ]
})
const description = computed(() => {
  const row = target.value
  if (!row) return ''
  const details =
    row.kind === 'campus'
      ? [row.name, row.studentNumber, row.school, row.campus].join(' · ')
      : row.maskedIdNumber
  return `申请 #${row.applicationId} · 用户 ID ${row.userId} · ${details}`
})
</script>

<template>
  <div class="queue-toolbar">
    <span aria-live="polite">
      <template v-if="loading">正在加载申请…</template>
      <template v-else-if="!loadError"
        >待审核 <strong>{{ rows.length }}</strong> 条</template
      >
    </span>
    <a-button :loading="loading" :disabled="submitting" @click="load"
      ><ReloadOutlined />刷新</a-button
    >
  </div>
  <a-alert
    v-if="loadError"
    class="admin-list-error"
    type="error"
    show-icon
    message="待审申请加载失败"
    :description="loadError"
  />
  <div v-else-if="!loading && !rows.length" class="admin-list-empty">
    <a-empty :image="Empty.PRESENTED_IMAGE_SIMPLE">
      <template #description>
        暂无待审核的{{ title }}申请
        <p v-if="kind === 'real'" class="real-hint">
          实名认证通过第三方核验后自动生效，此处仅显示需要人工审核的申请。
        </p>
      </template>
    </a-empty>
  </div>
  <a-table
    v-else
    class="admin-data-table"
    :columns="columns"
    :data-source="rows"
    :loading="loading"
    :pagination="false"
    :scroll="{ x: screens.xs ? '100%' : kind === 'campus' ? 910 : 580 }"
    row-key="applicationId"
    size="middle"
  >
    <template #bodyCell="{ column, record }">
      <div v-if="column.key === 'summary'" class="summary">
        <strong>申请 #{{ record.applicationId }} · 用户 ID {{ record.userId }}</strong>
        <template v-if="record.kind === 'campus'">
          <span>{{ record.name }} · 学号 {{ record.studentNumber }}</span>
          <span>{{ record.school }} · {{ record.campus }}</span>
        </template>
        <span v-else>身份证号 {{ record.maskedIdNumber }}</span>
      </div>
      <div v-else-if="column.key === 'actions'" class="table-actions">
        <a-button
          type="link"
          size="small"
          :disabled="loading || submitting"
          :aria-label="'通过申请 ' + record.applicationId"
          @click="openReview(record, 'approve')"
          >通过</a-button
        >
        <a-button
          type="link"
          size="small"
          danger
          :disabled="loading || submitting"
          :aria-label="'驳回申请 ' + record.applicationId"
          @click="openReview(record, 'reject')"
          >驳回</a-button
        >
      </div>
    </template>
    <template #emptyText><div class="admin-list-empty" /></template>
  </a-table>
  <AdminActionDialog
    v-model:open="reviewOpen"
    :title="(decision === 'approve' ? '通过' : '驳回') + title"
    :description="description"
    :danger="decision === 'reject'"
    :submitting="submitting"
    @submit="submitReview"
  />
</template>

<style scoped>
.queue-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  font-size: 13px;
  color: var(--color-muted);
}
.queue-toolbar strong {
  color: var(--color-primary);
}
.real-hint {
  margin: 8px 16px 0;
  color: var(--color-muted);
  font-size: 12px;
}
.admin-data-table :deep(.ant-table-cell) {
  overflow-wrap: anywhere;
}
.admin-data-table {
  --table-inset: 24px;
}
.admin-data-table :deep(.ant-table tr > .ant-table-cell:first-child) {
  padding-left: var(--table-inset);
}
.admin-data-table :deep(.ant-table tr > .ant-table-cell:last-child) {
  padding-right: calc(var(--table-inset) - 4px);
}
.summary {
  display: grid;
  gap: 5px;
  line-height: 1.6;
}
.summary strong {
  color: var(--color-muted);
  font-weight: 500;
}
@media (max-width: 760px) {
  .queue-toolbar {
    padding-inline: 16px;
  }
  .admin-data-table {
    --table-inset: 16px;
  }
}
</style>
