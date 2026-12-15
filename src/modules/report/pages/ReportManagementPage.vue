<script setup lang="ts">
import type { TableColumnsType } from 'ant-design-vue'
import AdminListPage from '@/shared/components/base/AdminListPage.vue'
import ResourceDetailDrawer from '@/shared/components/base/ResourceDetailDrawer.vue'
import AdminActionDialog from '@/shared/components/base/AdminActionDialog.vue'
import { useReports } from '@/modules/report/composables/useReports'
import type { ManagedReport } from '@/modules/report/types/report.types'
import { REPORT_STATUS_LABELS, REPORT_TARGET_LABELS } from '@/shared/constants/admin'
import { dateTime, enumOptions } from '@/shared/utils/admin'
const {
  list,
  detail,
  target,
  actionOpen,
  submitting,
  selectedStatus,
  secondaryOptions,
  openAction,
  submit,
} = useReports()
const { rows, loading, error, total, pagination } = list
const {
  open: detailOpen,
  loading: detailLoading,
  error: detailError,
  detail: selectedDetail,
} = detail
const columns: TableColumnsType<ManagedReport> = [
  { title: '举报 ID', dataIndex: 'id', width: 90 },
  { title: '举报原因', dataIndex: 'reason', ellipsis: true, width: 240 },
  { title: '类型', key: 'target', width: 90 },
  { title: '目标 ID', dataIndex: 'targetId', width: 95 },
  { title: '举报人 ID', dataIndex: 'reporterId', width: 105 },
  { title: '状态', key: 'status', width: 100 },
  { title: '提交时间', key: 'createdAt', width: 165 },
  { title: '操作', key: 'actions', width: 130, align: 'right' },
]
const filters = [
  { key: 'status', label: '处理状态', options: enumOptions(REPORT_STATUS_LABELS) },
  { key: 'targetType', label: '举报类型', options: enumOptions(REPORT_TARGET_LABELS) },
  { key: 'targetId', label: '目标 ID', numeric: true },
  { key: 'reporterId', label: '举报人 ID', numeric: true },
]
const statusOptions = enumOptions({ RESOLVED: '核实并处理', REJECTED: '驳回举报' })
</script>
<template>
  <AdminListPage
    title="举报处理"
    :columns="columns"
    :rows="rows"
    :filters="filters"
    :pagination="pagination"
    :loading="loading"
    :error="error"
    :total="total"
    @search="list.search"
    @refresh="list.load"
    ><template #bodyCell="{ column, record }"
      ><template v-if="column.key === 'target'">{{ REPORT_TARGET_LABELS[record.target] }}</template
      ><template v-else-if="column.key === 'status'"
        ><a-tag :color="record.status === 'PENDING' ? 'gold' : 'default'">{{
          REPORT_STATUS_LABELS[record.status]
        }}</a-tag></template
      ><template v-else-if="column.key === 'createdAt'">{{ dateTime(record.createdAt) }}</template
      ><template v-else-if="column.key === 'actions'"
        ><div class="table-actions">
          <a-button type="link" size="small" @click="detail.show(record.id)">详情</a-button
          ><a-button
            v-if="record.status === 'PENDING'"
            type="link"
            size="small"
            :disabled="submitting"
            @click="openAction(record)"
            >处理</a-button
          >
        </div></template
      ></template
    ></AdminListPage
  >
  <ResourceDetailDrawer
    v-model:open="detailOpen"
    :detail="selectedDetail"
    :loading="detailLoading"
    :error="detailError"
    @retry="detail.retry"
  />
  <AdminActionDialog
    v-model:open="actionOpen"
    title="处理举报"
    :description="`举报 #${target?.id ?? ''}：${target?.reason ?? ''}。联动下架或封禁会同时影响目标资源，请先核查详情与证据。`"
    :options="statusOptions"
    selection-label="处理结论"
    :secondary-options="secondaryOptions"
    :submitting="submitting"
    danger
    @selection-change="selectedStatus = $event"
    @submit="submit"
  />
</template>
