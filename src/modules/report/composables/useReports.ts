import { computed, ref } from 'vue'
import { message } from 'ant-design-vue'
import { getAdminReport, getAdminReports, handleReport } from '@/api/report/report.api'
import type { HandleReportDto } from '@/api/report/report.dto'
import type { ManagedReport } from '@/modules/report/types/report.types'
import { toManagedReport, toReportDetail } from '@/modules/report/report.adapter'
import { reportActions } from '@/modules/report/report.rules'
import { useAdminList } from '@/shared/composables/useAdminList'
import { useAdminDetail } from '@/shared/composables/useAdminDetail'
import { toPageResult } from '@/shared/utils/admin'
import type { ActionValues } from '@/shared/types/admin'
import { normalizeError, showError } from '@/services/http/error'
export function useReports() {
  const list = useAdminList(async (query) =>
    toPageResult(await getAdminReports(query), toManagedReport),
  )
  const detail = useAdminDetail(async (id) => toReportDetail(await getAdminReport(id)))
  const target = ref<ManagedReport | null>(null)
  const actionOpen = ref(false)
  const submitting = ref(false)
  const selectedStatus = ref('RESOLVED')
  const secondaryOptions = computed(() =>
    reportActions(target.value?.target || 'ORDER', selectedStatus.value),
  )
  function openAction(report: ManagedReport): void {
    if (report.status !== 'PENDING' || submitting.value) return
    target.value = report
    selectedStatus.value = 'RESOLVED'
    actionOpen.value = true
  }
  async function submit(values: ActionValues): Promise<void> {
    if (!target.value || submitting.value || !['RESOLVED', 'REJECTED'].includes(values.selection))
      return
    if (
      !reportActions(target.value.target, values.selection).some(
        (item) => item.value === values.secondary,
      )
    )
      return
    submitting.value = true
    try {
      const updated = await handleReport(target.value.id, {
        status: values.selection as HandleReportDto['status'],
        action: values.secondary as HandleReportDto['action'],
        reason: values.reason,
      })
      list.rows.value = list.rows.value.map((report) =>
        report.id === updated.id ? toManagedReport(updated) : report,
      )
      actionOpen.value = false
      void message.success('举报已处理')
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
    detail,
    target,
    actionOpen,
    submitting,
    selectedStatus,
    secondaryOptions,
    openAction,
    submit,
  }
}
