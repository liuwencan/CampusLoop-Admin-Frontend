import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import { useAdminList } from '@/shared/composables/useAdminList'
import type { PageResult } from '@/shared/types/admin'
const wrappers: ReturnType<typeof mount>[] = []
function setup(
  fetch: (query: import('@/shared/types/admin').AdminQuery) => Promise<PageResult<{ id: number }>>,
) {
  let state!: ReturnType<typeof useAdminList<{ id: number }>>
  wrappers.push(
    mount(
      defineComponent({
        setup() {
          state = useAdminList(fetch)
          return () => null
        },
      }),
    ),
  )
  return state
}
afterEach(() => {
  wrappers.forEach((w) => w.unmount())
  wrappers.length = 0
})
describe('后台服务端分页', () => {
  it('查询传递筛选，翻页保留筛选', async () => {
    const fetch = vi.fn().mockResolvedValue({ rows: [{ id: 1 }], page: 1, size: 20, total: 60 })
    const state = setup(fetch)
    await flushPromises()
    await state.search({ keyword: '教材', status: 'SOLD' })
    expect(fetch).toHaveBeenLastCalledWith({
      pageNo: 1,
      pageSize: 20,
      keyword: '教材',
      status: 'SOLD',
    })
    state.pagination.value.onChange(2, 20)
    await flushPromises()
    expect(fetch).toHaveBeenLastCalledWith({
      pageNo: 2,
      pageSize: 20,
      keyword: '教材',
      status: 'SOLD',
    })
  })
  it('旧响应不能覆盖新查询，失败保留错误并可恢复', async () => {
    let finish!: (value: PageResult<{ id: number }>) => void
    const fetch = vi
      .fn()
      .mockReturnValueOnce(
        new Promise((resolve) => {
          finish = resolve
        }),
      )
      .mockResolvedValue({ rows: [{ id: 2 }], page: 1, size: 20, total: 1 })
    const state = setup(fetch)
    await state.search({ keyword: '新' })
    finish({ rows: [{ id: 1 }], page: 1, size: 20, total: 1 })
    await flushPromises()
    expect(state.rows.value).toEqual([{ id: 2 }])
    fetch.mockRejectedValueOnce(new Error('服务异常'))
    await state.load()
    expect(state.error.value).toBe('服务异常')
    expect(state.rows.value).toEqual([{ id: 2 }])
    await state.load()
    expect(state.error.value).toBe('')
  })
})
