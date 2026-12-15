import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { message } from 'ant-design-vue'
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from '@/api/category/category.api'
import { useCategories } from '@/modules/category/composables/useCategories'
import type { CategoryDto } from '@/api/category/category.dto'

vi.mock('@/api/category/category.api', () => ({
  getCategories: vi.fn(),
  createCategory: vi.fn(),
  updateCategory: vi.fn(),
  deleteCategory: vi.fn(),
}))
const first = { id: 1, name: '教材教辅', sortOrder: 10, enabled: true }
const second = { id: 2, name: '数码产品', sortOrder: 0, enabled: false }
const wrappers: ReturnType<typeof mount>[] = []
function setup() {
  let state!: ReturnType<typeof useCategories>
  wrappers.push(
    mount(
      defineComponent({
        setup() {
          state = useCategories()
          return () => null
        },
      }),
    ),
  )
  return state
}
beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(getCategories).mockResolvedValue([first, second])
})
afterEach(() => {
  wrappers.forEach((wrapper) => wrapper.unmount())
  wrappers.length = 0
  message.destroy()
})

describe('分类管理流程', () => {
  it('初次加载并按排序值排列，关键词与状态组合筛选', async () => {
    const state = setup()
    await flushPromises()
    expect(state.filteredCategories.value.map((item) => item.id)).toEqual([2, 1])
    state.keyword.value = ' 教材 '
    expect(state.filteredCategories.value).toEqual([first])
    state.status.value = 'disabled'
    expect(state.filteredCategories.value).toEqual([])
    state.resetFilters()
    expect(state.filteredCategories.value).toHaveLength(2)
  })
  it('新增裁剪名称，成功关闭弹窗并刷新', async () => {
    const state = setup()
    await flushPromises()
    const created = { id: 3, name: '生活好物', sortOrder: 20, enabled: true }
    vi.mocked(createCategory).mockResolvedValue(created)
    vi.mocked(getCategories).mockResolvedValue([first, second, created])
    state.openEditor()
    await state.saveCategory({ ...created, name: ' 生活好物 ' })
    expect(createCategory).toHaveBeenCalledWith({ name: '生活好物', sortOrder: 20, enabled: true })
    expect(state.editorOpen.value).toBe(false)
    expect(state.categories.value).toHaveLength(3)
  })
  it('修改完整对象并支持停用；失败保留表单与原记录', async () => {
    const state = setup()
    await flushPromises()
    state.openEditor(first)
    vi.mocked(updateCategory).mockRejectedValue(new Error('名称已存在'))
    await state.saveCategory({ name: '新名称', sortOrder: 0, enabled: false })
    expect(updateCategory).toHaveBeenCalledWith(1, { name: '新名称', sortOrder: 0, enabled: false })
    expect(state.editorOpen.value).toBe(true)
    expect(state.categories.value[0]).toEqual(first)
    expect(state.saving.value).toBe(false)
  })

  it('成功停用后采用服务端结果，刷新失败仍保留已保存记录', async () => {
    const state = setup()
    await flushPromises()
    state.openEditor(first)
    const updated = { ...first, enabled: false, sortOrder: 0 }
    vi.mocked(updateCategory).mockResolvedValue(updated)
    vi.mocked(getCategories).mockRejectedValue(new Error('刷新暂时失败'))
    await state.saveCategory(updated)
    expect(state.categories.value.find((item) => item.id === first.id)).toEqual(updated)
    expect(state.editorOpen.value).toBe(false)
    expect(state.loadError.value).toBe('刷新暂时失败')
  })
  it('删除冲突保留记录，成功删除后缩减页码', async () => {
    const state = setup()
    await flushPromises()
    vi.mocked(deleteCategory).mockRejectedValueOnce(new Error('分类已被商品引用，不能删除'))
    await state.removeCategory(first)
    expect(state.categories.value).toHaveLength(2)
    state.pageSize.value = 1
    await nextTick()
    state.currentPage.value = 2
    vi.mocked(deleteCategory).mockResolvedValue()
    vi.mocked(getCategories).mockResolvedValue([second])
    await state.removeCategory(first)
    await nextTick()
    expect(state.categories.value).toEqual([second])
    expect(state.currentPage.value).toBe(1)
  })
  it('初始加载失败有错误状态，可重试恢复', async () => {
    vi.mocked(getCategories).mockRejectedValueOnce(new Error('服务不可用'))
    const state = setup()
    await flushPromises()
    expect(state.loadError.value).toBe('服务不可用')
    expect(state.loading.value).toBe(false)
    await state.loadCategories()
    expect(state.loadError.value).toBe('')
    expect(state.categories.value).toHaveLength(2)
  })
  it('并发读取只接受最新响应', async () => {
    let resolveOld!: (value: CategoryDto[]) => void
    vi.mocked(getCategories).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveOld = resolve
      }),
    )
    const state = setup()
    await state.loadCategories()
    resolveOld([])
    await flushPromises()
    expect(state.categories.value).toHaveLength(2)
  })
})
