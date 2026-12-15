import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import { message } from 'ant-design-vue'
import { getAdminReports, handleReport } from '@/api/report/report.api'
import type { AdminReportDto } from '@/api/report/report.dto'
import { useReports } from '@/modules/report/composables/useReports'
import { AppError } from '@/services/http/error'
vi.mock('@/api/report/report.api', () => ({
  getAdminReports: vi.fn(),
  getAdminReport: vi.fn(),
  handleReport: vi.fn(),
}))
const row: AdminReportDto = {
  id: 1,
  reporterId: 2,
  targetType: 'ITEM',
  targetId: 3,
  reason: '违规',
  evidence: '描述包含违规内容',
  status: 'PENDING',
  handleAction: null,
  handleReason: null,
  handledBy: null,
  handledAt: null,
  createdAt: null,
  updatedAt: null,
}
const page = {
  success: true,
  message: null,
  errorCode: null,
  data: [row],
  pageNo: 1,
  pageSize: 20,
  totalCount: 1,
  totalPage: 1,
}
const wrappers: ReturnType<typeof mount>[] = []
function setup() {
  let state!: ReturnType<typeof useReports>
  wrappers.push(
    mount(
      defineComponent({
        setup() {
          state = useReports()
          return () => null
        },
      }),
    ),
  )
  return state
}
beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(getAdminReports).mockResolvedValue(page)
})
afterEach(() => {
  wrappers.forEach((w) => w.unmount())
  wrappers.length = 0
  message.destroy()
})
describe('举报处理流程', () => {
  it('拒绝非法联动组合，合法处理成功保留结果即使刷新失败', async () => {
    const state = setup()
    await flushPromises()
    state.openAction(state.list.rows.value[0]!)
    await state.submit({ selection: 'REJECTED', secondary: 'OFF_SHELF_ITEM', reason: '原因' })
    expect(handleReport).not.toHaveBeenCalled()
    vi.mocked(handleReport).mockResolvedValue({
      ...row,
      status: 'RESOLVED',
      handleAction: 'OFF_SHELF_ITEM',
    })
    vi.mocked(getAdminReports).mockRejectedValue(new Error('刷新失败'))
    await state.submit({ selection: 'RESOLVED', secondary: 'OFF_SHELF_ITEM', reason: '核实违规' })
    expect(handleReport).toHaveBeenCalledWith(1, {
      status: 'RESOLVED',
      action: 'OFF_SHELF_ITEM',
      reason: '核实违规',
    })
    expect(state.list.rows.value[0]?.status).toBe('RESOLVED')
    expect(state.actionOpen.value).toBe(false)
  })
  it('网络失败保留表单，重复处理冲突刷新并关闭', async () => {
    const state = setup()
    await flushPromises()
    state.openAction(state.list.rows.value[0]!)
    vi.mocked(handleReport).mockRejectedValueOnce(new Error('网络异常'))
    await state.submit({ selection: 'REJECTED', secondary: 'NONE', reason: '证据不足' })
    expect(state.actionOpen.value).toBe(true)
    vi.mocked(handleReport).mockRejectedValueOnce(new AppError('已处理', 'RESOURCE_CONFLICT', 409))
    await state.submit({ selection: 'REJECTED', secondary: 'NONE', reason: '证据不足' })
    expect(state.actionOpen.value).toBe(false)
    expect(getAdminReports).toHaveBeenCalledTimes(2)
  })
})
