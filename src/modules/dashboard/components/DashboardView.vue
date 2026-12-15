<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, shallowRef } from 'vue'
import { ReloadOutlined } from '@ant-design/icons-vue'
import type { TableColumnsType } from 'ant-design-vue'
import { getDashboard, getTradeStatistics } from '@/api/dashboard/dashboard.api'
import { toDashboard, toTradeStatistics } from '@/modules/dashboard/dashboard.adapter'
import type { DashboardOverview, TradeDay } from '@/modules/dashboard/types/dashboard.types'
import { defaultDateRange, dateRangeError } from '@/modules/dashboard/dashboard.dates'
import { money } from '@/shared/utils/admin'
import { normalizeError } from '@/services/http/error'

const props = defineProps<{ statistics?: boolean }>()
const dates = reactive(defaultDateRange())
const applied = reactive({ ...dates })
const overview = shallowRef<DashboardOverview | null>(null)
const loading = ref(false)
const error = ref('')
const validationError = ref('')
let version = 0
const columns = computed<TableColumnsType<TradeDay>>(() => [
  { title: '日期', dataIndex: 'date', width: 130 },
  { title: '下单数', dataIndex: 'orders', width: 100 },
  ...(props.statistics ? [{ title: '支付订单', dataIndex: 'paidOrders', width: 100 }] : []),
  { title: '支付金额', key: 'paidAmount', width: 130 },
  { title: '完成订单', dataIndex: 'completedOrders', width: 100 },
  ...(props.statistics
    ? [
        { title: '完成金额', key: 'completedAmount', width: 130 },
        { title: '退款订单', dataIndex: 'refundedOrders', width: 100 },
        { title: '退款金额', key: 'refundedAmount', width: 130 },
      ]
    : []),
])
async function load(): Promise<void> {
  validationError.value = dateRangeError(dates.startDate, dates.endDate)
  if (validationError.value) return
  const current = ++version
  loading.value = true
  error.value = ''
  const query = { ...dates }
  try {
    const result = props.statistics
      ? toTradeStatistics(await getTradeStatistics(query))
      : toDashboard(await getDashboard(query))
    if (current === version) {
      overview.value = result
      Object.assign(applied, query)
    }
  } catch (cause) {
    if (current === version) error.value = normalizeError(cause).message
  } finally {
    if (current === version) loading.value = false
  }
}
onMounted(() => {
  void load()
})
onUnmounted(() => {
  version++
})
</script>
<template>
  <section class="dashboard-page">
    <form class="dashboard-dates" @submit.prevent="load">
      <a-input v-model:value="dates.startDate" type="date" aria-label="统计开始日期" /><span
        >至</span
      ><a-input v-model:value="dates.endDate" type="date" aria-label="统计结束日期" /><a-button
        type="primary"
        html-type="submit"
        :loading="loading"
        >查询</a-button
      ><a-button :loading="loading" @click="load"><ReloadOutlined />刷新</a-button
      ><small>{{
        statistics
          ? '按事件时间统计，结束日期包含当天'
          : '日期仅影响每日交易，总览为累计或当前状态数量'
      }}</small>
    </form>
    <a-alert
      v-if="error || validationError"
      type="error"
      show-icon
      :message="validationError || '统计加载失败'"
      :description="validationError ? undefined : error"
      class="dashboard-error"
    /><a-spin :spinning="loading"
      ><template v-if="overview"
        ><div class="metric-grid">
          <article v-for="metric in overview.metrics" :key="metric.label" class="metric-card">
            <p>{{ metric.label }}</p>
            <strong>{{
              metric.currency ? money(metric.value) : metric.value.toLocaleString('zh-CN')
            }}</strong><small v-if="metric.note">{{ metric.note }}</small>
          </article>
        </div>
        <section class="daily-card">
          <header>
            <h2>每日交易明细</h2>
            <span>{{ applied.startDate }} 至 {{ applied.endDate }}</span>
          </header>
          <a-table
            :columns="columns"
            :data-source="overview.daily"
            :pagination="{ pageSize: 14, showSizeChanger: false }"
            :scroll="{ x: statistics ? 1000 : 580 }"
            row-key="id"
            size="middle"
            ><template #bodyCell="{ column, record }"
              ><template
                v-if="
                  ['paidAmount', 'completedAmount', 'refundedAmount'].includes(String(column.key))
                "
                >{{ money(record[column.key]) }}</template
              ></template
            ></a-table
          >
        </section></template
      ><a-empty v-else-if="!loading && !error" description="暂无统计数据"
    /></a-spin>
  </section>
</template>
<style scoped>
.dashboard-dates {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
}
.dashboard-dates .ant-input {
  width: 155px;
}
.dashboard-dates small {
  color: var(--color-muted);
  font-size: 11px;
}
.dashboard-error {
  margin-bottom: 24px;
}
.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}
.metric-card {
  min-height: 142px;
  padding: 22px;
  border: 1px solid var(--color-line);
  border-radius: 12px;
  background: var(--color-white);
}
.metric-card p {
  margin: 0 0 13px;
  color: var(--color-muted);
  font-size: 12px;
}
.metric-card strong {
  display: block;
  font-size: clamp(20px, 2vw, 29px);
  font-weight: 600;
  overflow-wrap: anywhere;
}
.metric-card small {
  display: block;
  margin-top: 12px;
  color: var(--color-subtle);
  font-size: 10px;
}
.daily-card {
  margin-top: 24px;
  overflow: hidden;
  border: 1px solid var(--color-line);
  border-radius: 12px;
  background: var(--color-white);
}
.daily-card header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding: 22px;
}
.daily-card h2 {
  margin: 0;
  font-size: 15px;
}
.daily-card header span {
  font-size: 11px;
  color: var(--color-muted);
}
.daily-card :deep(.ant-table) {
  font-size: 12px;
}
.daily-card :deep(.ant-table-thead > tr > th) {
  background: var(--color-content);
}
.daily-card :deep(.ant-pagination) {
  padding-inline: 20px;
}
@media (max-width: 1100px) {
  .metric-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 760px) {
  .metric-grid {
    gap: 12px;
  }
  .metric-card {
    padding: 16px;
  }
  .metric-card strong {
    font-size: 20px;
  }
  .dashboard-dates .ant-input {
    width: calc(50% - 20px);
  }
}
</style>
