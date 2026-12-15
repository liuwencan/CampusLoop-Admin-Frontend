import { onUnmounted, ref, shallowRef } from 'vue'
import type { ResourceDetail } from '@/shared/types/admin'
import { normalizeError } from '@/services/http/error'

export function useAdminDetail(fetchDetail: (id: number) => Promise<ResourceDetail>) {
  const open = ref(false)
  const loading = ref(false)
  const error = ref('')
  const detail = shallowRef<ResourceDetail | null>(null)
  let selectedId = 0
  let version = 0
  async function show(id: number): Promise<void> {
    selectedId = id
    const current = ++version
    open.value = true
    loading.value = true
    error.value = ''
    detail.value = null
    try {
      const result = await fetchDetail(id)
      if (current === version) detail.value = result
    } catch (cause) {
      if (current === version) error.value = normalizeError(cause).message
    } finally {
      if (current === version) loading.value = false
    }
  }
  function retry(): void {
    void show(selectedId)
  }
  onUnmounted(() => {
    version++
  })
  return { open, loading, error, detail, show, retry }
}
