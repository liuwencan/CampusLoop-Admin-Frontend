import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { getCategories } from '@/api/category/category.api'
import { forceOffShelf, getAdminProduct, getAdminProducts } from '@/api/product/product.api'
import { useProductReviews } from '@/modules/product-review'
import { toManagedProduct, toProductDetail } from '@/modules/product/product.adapter'
import type { ManagedProduct } from '@/modules/product/types/product.types'
import { useAdminList } from '@/shared/composables/useAdminList'
import { useAdminDetail } from '@/shared/composables/useAdminDetail'
import { ITEM_STATUS_LABELS } from '@/shared/constants/admin'
import { toPageResult } from '@/shared/utils/admin'
import { normalizeError, showError } from '@/services/http/error'
import type { ActionValues, SelectOption } from '@/shared/types/admin'

export function useProducts() {
  const route = useRoute()
  const router = useRouter()
  const categoryOptions = ref<SelectOption<number>[]>([])
  async function loadCategories(): Promise<void> {
    try {
      const categories = await getCategories()
      categoryOptions.value = categories.map(({ id, name }) => ({ value: id, label: name }))
    } catch (error) {
      showError(error)
    }
  }
  onMounted(loadCategories)
  const presetFilters = computed(() => {
    const status = route.query.status
    return {
      status:
        typeof status === 'string' && Object.hasOwn(ITEM_STATUS_LABELS, status)
          ? status
          : undefined,
    }
  })

  const pendingCount = ref<number>()
  let countVersion = 0
  async function loadPendingCount(version: number) {
    try {
      const result = await getAdminProducts({ pageNo: 1, pageSize: 1, status: 'PENDING_REVIEW' })
      if (version === countVersion) pendingCount.value = result.totalCount
    } catch {
      if (version === countVersion) pendingCount.value = undefined
    }
  }
  const list = useAdminList(async (query) => {
    const useListCount =
      query.status === 'PENDING_REVIEW' &&
      !query.keyword &&
      !query.sellerId &&
      !query.categoryId &&
      !query.startDate &&
      !query.endDate
    const version = ++countVersion
    if (!useListCount) void loadPendingCount(version)
    const page = await getAdminProducts(query)
    if (useListCount && version === countVersion) pendingCount.value = page.totalCount
    return toPageResult(page, toManagedProduct)
  })
  if (presetFilters.value.status) list.query.value.status = presetFilters.value.status
  watch(presetFilters, ({ status }) => {
    if (status !== list.query.value.status) void list.search({ ...list.query.value, status })
  })
  function search(filters: Record<string, string | number | undefined>): void {
    const status = typeof filters.status === 'string' ? filters.status : undefined
    void list.search(filters)
    if (status !== route.query.status) void router.replace({ query: { ...route.query, status } })
  }

  function updateStatus(id: number, status: ManagedProduct['status']) {
    if (!list.query.value.status || list.query.value.status === status) {
      list.rows.value = list.rows.value.map((row) => (row.id === id ? { ...row, status } : row))
    } else if (list.rows.value.some((row) => row.id === id)) {
      list.rows.value = list.rows.value.filter((row) => row.id !== id)
      list.total.value = Math.max(0, list.total.value - 1)
    }
  }
  const review = useProductReviews(async (updated) => {
    if (updated) {
      updateStatus(updated.id, updated.status)
      if (pendingCount.value !== undefined) pendingCount.value = Math.max(0, pendingCount.value - 1)
    }
    await list.load()
  })
  const detail = useAdminDetail(async (id) => toProductDetail(await getAdminProduct(id)))
  const target = ref<ManagedProduct | null>(null)
  const actionOpen = ref(false)
  const submitting = ref(false)
  const busy = computed(() => submitting.value || review.submitting.value || list.loading.value)
  function openAction(product: ManagedProduct): void {
    if (product.status !== 'ON_SALE' || busy.value) return
    target.value = product
    actionOpen.value = true
  }
  async function submit(values: ActionValues): Promise<void> {
    if (!target.value || target.value.status !== 'ON_SALE' || submitting.value) return
    submitting.value = true
    try {
      await forceOffShelf(target.value.id, { reason: values.reason })
      updateStatus(target.value.id, 'OFF_SHELF')
      actionOpen.value = false
      void message.success('商品已强制下架')
      await list.load()
    } catch (error) {
      showError(error)
      if (normalizeError(error).status === 409) {
        actionOpen.value = false
        await list.load()
      }
    } finally {
      submitting.value = false
    }
  }
  return {
    list,
    categoryOptions,
    refresh() {
      void loadCategories()
      void list.load()
    },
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
  }
}
