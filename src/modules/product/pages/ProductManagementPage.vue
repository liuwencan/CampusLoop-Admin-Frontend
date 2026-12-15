<script setup lang="ts">
import { computed } from 'vue'
import { Grid } from 'ant-design-vue'
import type { TableColumnsType } from 'ant-design-vue'
import AdminListPage from '@/shared/components/base/AdminListPage.vue'
import ResourceDetailDrawer from '@/shared/components/base/ResourceDetailDrawer.vue'
import AdminActionDialog from '@/shared/components/base/AdminActionDialog.vue'
import { ProductReviewDialog } from '@/modules/product-review'
import ProductCover from '@/modules/product/components/ProductCover.vue'
import { useProducts } from '@/modules/product/composables/useProducts'
import type { ManagedProduct } from '@/modules/product/types/product.types'
import { ITEM_STATUS_LABELS } from '@/shared/constants/admin'
import { dateTime, enumOptions, money } from '@/shared/utils/admin'
const {
  list,
  categoryOptions,
  refresh,
  presetFilters,
  search,
  pendingCount,
  review,
  busy,
  detail,
  target,
  actionOpen,
  submitting,
  openAction,
  submit,
} = useProducts()
const {
  selectedProduct,
  decision,
  reviewOpen,
  submitting: reviewing,
  openReview,
  submitReview,
} = review
const { rows, loading, error, total, pagination } = list
const {
  open: detailOpen,
  loading: detailLoading,
  error: detailError,
  detail: selectedDetail,
} = detail
const screens = Grid.useBreakpoint()
const columns = computed<TableColumnsType<ManagedProduct>>(() => [
  { title: 'ID', dataIndex: 'id', width: 80 },
  { title: '商品主图', key: 'cover', width: 92, align: 'center' },
  { title: '商品名称', dataIndex: 'title', ellipsis: true, width: 210 },
  { title: '发布者 ID', dataIndex: 'sellerId', width: 100 },
  { title: '分类名称', key: 'categoryName', width: 120, ellipsis: true },
  { title: '价格', key: 'price', width: 100 },
  { title: '状态', key: 'status', width: 110 },
  { title: '发布时间', key: 'createdAt', width: 165 },
  {
    title: '操作',
    key: 'actions',
    width: 180,
    align: 'right',
    fixed: screens.value.sm ? 'right' : false,
  },
])
const statusOptions = computed(() => [
  { value: '', label: '全部商品' },
  ...enumOptions(ITEM_STATUS_LABELS).map((option) =>
    option.value === 'PENDING_REVIEW' && pendingCount.value !== undefined
      ? { ...option, label: option.label + '（' + pendingCount.value + '）' }
      : option,
  ),
])
const statusColors: Record<string, string> = {
  PENDING_REVIEW: 'gold',
  ON_SALE: 'green',
  REJECTED: 'red',
  SOLD: 'blue',
}
const filters = computed(() => [
  { key: 'sellerId', label: '发布者 ID', numeric: true },
  { key: 'categoryId', label: '分类名称', options: categoryOptions.value },
  { key: 'status', label: '商品状态', options: statusOptions.value },
])
</script>
<template>
  <AdminListPage
    title="商品管理"
    :columns="columns"
    :rows="rows"
    :filters="filters"
    :preset-filters="presetFilters"
    :pagination="pagination"
    :loading="loading"
    :error="error"
    :total="total"
    @search="search"
    @refresh="refresh"
  >
    <template #bodyCell="{ column, record }">
      <ProductCover
        v-if="column.key === 'cover'"
        :key="record.images[0]"
        :src="record.images[0]"
        :title="record.title"
      />
      <template v-else-if="column.key === 'categoryName'">{{
        record.categoryName || '—'
      }}</template>
      <template v-else-if="column.key === 'price'">{{ money(record.price) }}</template><template
        v-else-if="column.key === 'status'"
        ><a-tag :color="statusColors[record.status] || 'default'">{{
          ITEM_STATUS_LABELS[record.status] || record.status
        }}</a-tag></template
      ><template v-else-if="column.key === 'createdAt'">{{ dateTime(record.createdAt) }}</template
      ><template v-else-if="column.key === 'actions'"
        ><div class="table-actions">
          <a-button type="link" size="small" @click="detail.show(record.id)">详情</a-button>
          <template v-if="record.status === 'PENDING_REVIEW'">
            <a-button
              type="link"
              size="small"
              :disabled="busy"
              @click="openReview(record, 'approve')"
              >通过</a-button
            >
            <a-button
              type="link"
              size="small"
              danger
              :disabled="busy"
              @click="openReview(record, 'reject')"
              >驳回</a-button
            >
          </template>
          <a-button
            v-else-if="record.status === 'ON_SALE'"
            type="link"
            size="small"
            danger
            :disabled="busy"
            @click="openAction(record)"
            >强制下架</a-button
          >
        </div></template
      ></template
    >
  </AdminListPage>
  <ProductReviewDialog
    v-model:open="reviewOpen"
    :product="selectedProduct"
    :decision="decision"
    :submitting="reviewing"
    @submit="submitReview"
  />
  <ResourceDetailDrawer
    v-model:open="detailOpen"
    :detail="selectedDetail"
    :loading="detailLoading"
    :error="detailError"
    @retry="detail.retry"
  />
  <AdminActionDialog
    v-model:open="actionOpen"
    title="强制下架商品"
    :description="`商品：${target?.title ?? ''}。下架后前台将不再展示，存在进行中订单的商品无法下架。`"
    :submitting="submitting"
    danger
    @submit="submit"
  />
</template>
