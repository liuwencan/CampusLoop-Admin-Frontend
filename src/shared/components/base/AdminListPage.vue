<script setup lang="ts" generic="T extends { id: number }">
import { reactive, ref, watch } from 'vue'
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons-vue'
import { Empty } from 'ant-design-vue'
import type { TableColumnsType, TablePaginationConfig } from 'ant-design-vue'
import type { AdminFilter } from '@/shared/types/admin'
import ManagementPage from '@/shared/components/base/ManagementPage.vue'

const props = defineProps<{
  title: string
  columns: TableColumnsType<T>
  rows: T[]
  filters: AdminFilter[]
  presetFilters?: Record<string, string | number | undefined>
  pagination: TablePaginationConfig
  loading: boolean
  error: string
  total: number
}>()
const emit = defineEmits<{
  search: [filters: Record<string, string | number | undefined>]
  refresh: []
}>()
const values = reactive<Record<string, string | number | undefined>>({})
watch(
  () => props.presetFilters,
  (presets) => {
    if (presets) Object.assign(values, presets)
  },
  { immediate: true },
)
const filterError = ref('')
function search(): void {
  filterError.value = ''
  if (values.startDate && values.endDate && values.startDate > values.endDate) {
    filterError.value = '开始日期不能晚于结束日期'
    return
  }
  emit(
    'search',
    Object.fromEntries(
      Object.entries(values).map(([key, value]) => [
        key,
        typeof value === 'string' ? value.trim() || undefined : value,
      ]),
    ),
  )
}
function reset(): void {
  for (const key of Object.keys(values)) delete values[key]
  search()
}
</script>

<template>
  <ManagementPage
    :list-title="`${title}列表`"
    :columns="columns"
    empty-title="暂无记录"
    empty-description=""
  >
    <template #content>
      <form class="admin-filters" @submit.prevent="search">
        <a-input
          v-model:value="values.keyword"
          class="keyword-filter"
          placeholder="输入关键词搜索"
          aria-label="搜索关键词"
          allow-clear
          ><template #prefix><SearchOutlined /></template></a-input
        ><template v-for="filter in filters" :key="filter.key"
          ><a-select
            v-if="filter.options"
            v-model:value="values[filter.key]"
            :options="filter.options"
            :placeholder="filter.label"
            :aria-label="filter.label"
            allow-clear
            class="select-filter" /><a-input-number
            v-else-if="filter.numeric"
            v-model:value="values[filter.key]"
            :placeholder="filter.label"
            :aria-label="filter.label"
            :min="1"
            :max="Number.MAX_SAFE_INTEGER"
            :precision="0"
            class="id-filter" /></template
        ><a-input
          v-model:value="values.startDate"
          type="date"
          aria-label="创建开始日期"
          class="date-filter"
        /><span class="date-divider">至</span
        ><a-input
          v-model:value="values.endDate"
          type="date"
          aria-label="创建结束日期"
          class="date-filter"
        /><a-button type="primary" html-type="submit" :loading="loading">查询</a-button
        ><a-button @click="reset">重置</a-button
        ><a-button :loading="loading" @click="emit('refresh')"><ReloadOutlined />刷新</a-button>
        <span class="list-total">共 {{ total }} 条记录</span>
      </form>
      <a-alert
        v-if="filterError || error"
        class="admin-list-error"
        type="error"
        show-icon
        :message="filterError || '列表加载失败'"
        :description="filterError ? undefined : error"
      />
      <a-table
        class="admin-data-table"
        :columns="columns"
        :data-source="rows"
        :pagination="pagination"
        :loading="loading"
        :scroll="{ x: 1000 }"
        row-key="id"
        size="middle"
        ><template #bodyCell="slotProps"><slot name="bodyCell" v-bind="slotProps" /></template
        ><template #emptyText
          ><div class="admin-list-empty">
            <a-empty
              :image="Empty.PRESENTED_IMAGE_SIMPLE"
              :description="error ? '暂时无法加载，请重试' : '暂无符合条件的记录'"
            /></div></template
      ></a-table>
    </template>
  </ManagementPage>
</template>
