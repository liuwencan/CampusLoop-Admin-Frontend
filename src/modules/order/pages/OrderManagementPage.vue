<script setup lang="ts">
import type { TableColumnsType } from 'ant-design-vue'
import AdminListPage from '@/shared/components/base/AdminListPage.vue'
import ResourceDetailDrawer from '@/shared/components/base/ResourceDetailDrawer.vue'
import { useAdminList } from '@/shared/composables/useAdminList'
import { useAdminDetail } from '@/shared/composables/useAdminDetail'
import { getAdminOrder, getAdminOrders } from '@/api/order/order.api'
import { toManagedOrder, toOrderDetail } from '@/modules/order/order.adapter'
import type { ManagedOrder } from '@/modules/order/types/order.types'
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  REFUND_STATUS_LABELS,
} from '@/shared/constants/admin'
import { dateTime, enumOptions, money, toPageResult } from '@/shared/utils/admin'
const list = useAdminList(async (query) =>
  toPageResult(await getAdminOrders(query), toManagedOrder),
)
const detail = useAdminDetail(async (id) => toOrderDetail(await getAdminOrder(id)))
const { rows, loading, error, total, pagination } = list
const {
  open: detailOpen,
  loading: detailLoading,
  error: detailError,
  detail: selectedDetail,
} = detail
const columns: TableColumnsType<ManagedOrder> = [
  { title: '订单号', dataIndex: 'number', width: 200 },
  { title: '商品', dataIndex: 'itemTitle', ellipsis: true, width: 180 },
  { title: '买家 ID', dataIndex: 'buyerId', width: 95 },
  { title: '卖家 ID', dataIndex: 'sellerId', width: 95 },
  { title: '金额', key: 'amount', width: 100 },
  { title: '订单状态', key: 'status', width: 110 },
  { title: '支付', key: 'payment', width: 100 },
  { title: '退款', key: 'refund', width: 100 },
  { title: '创建时间', key: 'createdAt', width: 165 },
  { title: '操作', key: 'actions', width: 80 },
]
const filters = [
  { key: 'orderStatus', label: '订单状态', options: enumOptions(ORDER_STATUS_LABELS) },
  { key: 'paymentStatus', label: '支付状态', options: enumOptions(PAYMENT_STATUS_LABELS) },
  { key: 'refundStatus', label: '退款状态', options: enumOptions(REFUND_STATUS_LABELS) },
  { key: 'buyerId', label: '买家 ID', numeric: true },
  { key: 'sellerId', label: '卖家 ID', numeric: true },
  { key: 'itemId', label: '商品 ID', numeric: true },
]
</script>
<template>
  <AdminListPage
    title="订单管理"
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
      ><template v-if="column.key === 'amount'">{{ money(record.amount) }}</template
      ><template v-else-if="column.key === 'status'">{{
        ORDER_STATUS_LABELS[record.status] || record.status
      }}</template
      ><template v-else-if="column.key === 'payment'">{{
        PAYMENT_STATUS_LABELS[record.payment] || record.payment
      }}</template
      ><template v-else-if="column.key === 'refund'">{{
        REFUND_STATUS_LABELS[record.refund] || record.refund
      }}</template
      ><template v-else-if="column.key === 'createdAt'">{{ dateTime(record.createdAt) }}</template
      ><template v-else-if="column.key === 'actions'"
        ><a-button type="link" size="small" @click="detail.show(record.id)"
          >详情</a-button
        ></template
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
</template>
