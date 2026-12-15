import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import type { AdminQuery, PageResult } from '@/shared/types/admin'
import { normalizeError } from '@/services/http/error'

export function useAdminList<T>(fetchPage: (query: AdminQuery) => Promise<PageResult<T>>) {
  const rows = shallowRef<T[]>([])
  const query = ref<AdminQuery>({ pageNo: 1, pageSize: 20 })
  const loading = ref(false)
  const error = ref('')
  const total = ref(0)
  let version = 0
  async function load(): Promise<void> {
    const current = ++version
    loading.value = true
    error.value = ''
    try {
      const result = await fetchPage({ ...query.value })
      if (current !== version) return
      rows.value = result.rows
      total.value = result.total
      query.value.pageNo = result.page
      query.value.pageSize = result.size
      const last = Math.max(1, Math.ceil(result.total / result.size))
      if (result.page > last) {
        query.value.pageNo = last
        await load()
      }
    } catch (cause) {
      if (current === version) error.value = normalizeError(cause).message
    } finally {
      if (current === version) loading.value = false
    }
  }
  async function search(filters: Record<string, string | number | undefined>): Promise<void> {
    query.value = { ...filters, pageNo: 1, pageSize: query.value.pageSize }
    await load()
  }
  const pagination = computed(() => ({
    current: query.value.pageNo,
    pageSize: query.value.pageSize,
    total: total.value,
    showSizeChanger: true,
    pageSizeOptions: ['10', '20', '50', '100'],
    showTotal: (count: number) => `共 ${count} 条`,
    onChange: (page: number, size: number) => {
      query.value.pageNo = size === query.value.pageSize ? page : 1
      query.value.pageSize = size
      void load()
    },
  }))
  onMounted(() => {
    void load()
  })
  onUnmounted(() => {
    version++
  })
  return { rows, query, loading, error, total, pagination, load, search }
}
