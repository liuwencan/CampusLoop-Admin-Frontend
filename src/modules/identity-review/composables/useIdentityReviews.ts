import { onMounted, ref, shallowRef } from 'vue'
import { message } from 'ant-design-vue'
import { campusReviews, realReviews } from '@/api/identity-review/identity-review.api'
import { normalizeError, showError } from '@/services/http/error'
import { ADMIN_REASON_MAX_LENGTH } from '@/shared/constants/admin'
import { toCampusApplication, toRealApplication } from '../identity-review.adapter'
import type { PendingApplication, ReviewDecision, ReviewKind } from '../types/identity-review.types'

export function useIdentityReviews(kind: ReviewKind) {
  const rows = shallowRef<PendingApplication[]>([])
  const loading = ref(false)
  const loadError = ref('')
  const target = shallowRef<PendingApplication | null>(null)
  const decision = ref<ReviewDecision>('approve')
  const submitting = ref(false)
  const reviewOpen = ref(false)

  async function load(): Promise<void> {
    if (loading.value || reviewOpen.value) return
    loading.value = true
    loadError.value = ''
    try {
      rows.value =
        kind === 'campus'
          ? (await campusReviews.pending())
              .filter((row) => row.status === 'PENDING')
              .map(toCampusApplication)
          : (await realReviews.pending())
              .filter((row) => row.status === 'PENDING')
              .map(toRealApplication)
    } catch (error) {
      rows.value = []
      loadError.value = normalizeError(error).message
    } finally {
      loading.value = false
    }
  }

  function openReview(row: PendingApplication, choice: ReviewDecision): void {
    if (loading.value || submitting.value || reviewOpen.value || row.kind !== kind) return
    target.value = row
    decision.value = choice
    reviewOpen.value = true
  }

  async function submitReview({ reason }: { reason: string }): Promise<void> {
    const application = target.value
    const trimmed = reason.trim()
    if (
      !application ||
      !reviewOpen.value ||
      submitting.value ||
      !trimmed ||
      trimmed.length > ADMIN_REASON_MAX_LENGTH
    )
      return
    submitting.value = true
    try {
      const api = kind === 'campus' ? campusReviews : realReviews
      const approving = decision.value === 'approve'
      const result = await api.decide(application.applicationId, decision.value, {
        reason: trimmed,
      })
      if (
        result.id !== application.applicationId ||
        result.status !== (approving ? 'VERIFIED' : 'REJECTED')
      ) {
        throw new Error('审核结果与申请不符，请刷新后核实')
      }
      rows.value = rows.value.filter((row) => row.applicationId !== application.applicationId)
      reviewOpen.value = false
      void message.success(approving ? '认证已通过' : '认证已驳回')
    } catch (error) {
      const normalized = normalizeError(error)
      showError(normalized)
      if (
        normalized.status === 409 ||
        normalized.code === 'RESOURCE_CONFLICT' ||
        normalized.code === 'RESOURCE_NOT_FOUND'
      ) {
        reviewOpen.value = false
        await load()
      }
    } finally {
      submitting.value = false
    }
  }

  onMounted(load)
  return {
    rows,
    loading,
    loadError,
    load,
    target,
    decision,
    submitting,
    reviewOpen,
    openReview,
    submitReview,
  }
}
