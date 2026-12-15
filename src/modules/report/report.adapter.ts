import type { AdminReportDto } from '@/api/report/report.dto'
import type { ManagedReport } from '@/modules/report/types/report.types'
import type { ResourceDetail } from '@/shared/types/admin'
import {
  REPORT_ACTION_LABELS,
  REPORT_STATUS_LABELS,
  REPORT_TARGET_LABELS,
} from '@/shared/constants/admin'
import { dateTime } from '@/shared/utils/admin'
export function toManagedReport(dto: AdminReportDto): ManagedReport {
  return {
    id: dto.id,
    reporterId: dto.reporterId,
    target: dto.targetType,
    targetId: dto.targetId,
    reason: dto.reason,
    status: dto.status,
    createdAt: dto.createdAt,
  }
}
export function toReportDetail(dto: AdminReportDto): ResourceDetail {
  return {
    title: `举报详情 #${dto.id}`,
    sections: [
      {
        title: '举报信息',
        fields: [
          { label: '举报人 ID', value: dto.reporterId },
          { label: '目标类型', value: REPORT_TARGET_LABELS[dto.targetType] },
          { label: '目标 ID', value: dto.targetId },
          { label: '举报原因', value: dto.reason },
          { label: '证据说明', value: dto.evidence },
          { label: '状态', value: REPORT_STATUS_LABELS[dto.status] },
          { label: '提交时间', value: dateTime(dto.createdAt) },
        ],
      },
      {
        title: '处理结果',
        fields: [
          {
            label: '处理操作',
            value: dto.handleAction
              ? REPORT_ACTION_LABELS[dto.handleAction] || dto.handleAction
              : '—',
          },
          { label: '处理原因', value: dto.handleReason },
          { label: '处理人 ID', value: dto.handledBy },
          { label: '处理时间', value: dateTime(dto.handledAt) },
        ],
      },
    ],
  }
}
