import { computed, onMounted, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from '@/api/category/category.api'
import { toCategory, toCategoryRequest } from '@/modules/category/category.adapter'
import type {
  Category,
  CategoryFormValues,
  CategoryStatusFilter,
} from '@/modules/category/types/category.types'
import { normalizeError, showError } from '@/services/http/error'

export function useCategories() {
  const categories = ref<Category[]>([])
  const loading = ref(false)
  const loadError = ref('')
  const keyword = ref('')
  const status = ref<CategoryStatusFilter>('all')
  const currentPage = ref(1)
  const pageSize = ref(10)
  const editorOpen = ref(false)
  const editingCategory = ref<Category | null>(null)
  const saving = ref(false)
  const deletingId = ref<number | null>(null)
  const busy = computed(() => saving.value || deletingId.value !== null)
  let requestVersion = 0

  const filteredCategories = computed(() =>
    categories.value
      .filter((category) => {
        const matchesKeyword = category.name
          .toLocaleLowerCase()
          .includes(keyword.value.trim().toLocaleLowerCase())
        const matchesStatus =
          status.value === 'all' || category.enabled === (status.value === 'enabled')
        return matchesKeyword && matchesStatus
      })
      .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id),
  )

  watch([keyword, status, pageSize], () => {
    currentPage.value = 1
  })
  watch(
    () => filteredCategories.value.length,
    (total) => {
      currentPage.value = Math.min(
        currentPage.value,
        Math.max(1, Math.ceil(total / pageSize.value)),
      )
    },
  )

  async function loadCategories(): Promise<void> {
    const version = ++requestVersion
    loading.value = true
    loadError.value = ''
    try {
      const result = await getCategories()
      if (version === requestVersion) categories.value = result.map(toCategory)
    } catch (error) {
      if (version === requestVersion) loadError.value = normalizeError(error).message
    } finally {
      if (version === requestVersion) loading.value = false
    }
  }

  function openEditor(category: Category | null = null): void {
    if (busy.value) return
    editingCategory.value = category ? { ...category } : null
    editorOpen.value = true
  }

  async function saveCategory(values: CategoryFormValues): Promise<void> {
    if (busy.value) return
    saving.value = true
    const editing = editingCategory.value
    try {
      const request = toCategoryRequest(values)
      const result = toCategory(
        editing ? await updateCategory(editing.id, request) : await createCategory(request),
      )
      // Invalidate pending reads so an older list cannot undo a successful mutation.
      requestVersion++
      loading.value = false
      categories.value = editing
        ? categories.value.map((item) => (item.id === result.id ? result : item))
        : [...categories.value, result]
      editorOpen.value = false
      void message.success(editing ? '分类已更新' : '分类已新增')
      await loadCategories()
    } catch (error) {
      showError(error)
    } finally {
      saving.value = false
    }
  }

  async function removeCategory(category: Category): Promise<void> {
    if (busy.value) return
    deletingId.value = category.id
    try {
      await deleteCategory(category.id)
      requestVersion++
      loading.value = false
      categories.value = categories.value.filter((item) => item.id !== category.id)
      void message.success('分类已删除')
      await loadCategories()
    } catch (error) {
      showError(error)
    } finally {
      deletingId.value = null
    }
  }

  function resetFilters(): void {
    keyword.value = ''
    status.value = 'all'
  }
  onMounted(() => {
    void loadCategories()
  })

  return {
    categories,
    loading,
    loadError,
    keyword,
    status,
    currentPage,
    pageSize,
    filteredCategories,
    editorOpen,
    editingCategory,
    saving,
    deletingId,
    busy,
    loadCategories,
    openEditor,
    saveCategory,
    removeCategory,
    resetFilters,
  }
}
