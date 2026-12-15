import { ref, shallowRef } from 'vue'
import { message } from 'ant-design-vue'
import { approveProduct, rejectProduct } from '@/api/product-review/product-review.api'
import { toReviewProduct } from '@/modules/product-review/product-review.adapter'
import type {
  ReviewDecision,
  ReviewProduct,
  ReviewSubmission,
} from '@/modules/product-review/types/product-review.types'
import {
  REVIEW_CONFLICT_CODES,
  REVIEW_REASON_MAX_LENGTH,
} from '@/modules/product-review/product-review.constants'
import { normalizeError, showError } from '@/services/http/error'

export function useProductReviews(refresh: (updated?: ReviewProduct) => Promise<void>) {
  const selectedProduct = shallowRef<ReviewProduct | null>(null)
  const decision = ref<ReviewDecision>('approve')
  const reviewOpen = ref(false)
  const submitting = ref(false)

  function openReview(product: ReviewProduct, choice: ReviewDecision): void {
    if (product.status !== 'PENDING_REVIEW' || submitting.value || reviewOpen.value) return
    selectedProduct.value = product
    decision.value = choice
    reviewOpen.value = true
  }

  async function submitReview(submission: ReviewSubmission): Promise<void> {
    const product = selectedProduct.value
    const reason = submission.reason.trim()
    if (
      !reviewOpen.value ||
      submitting.value ||
      product?.status !== 'PENDING_REVIEW' ||
      submission.decision !== decision.value ||
      !reason ||
      reason.length > REVIEW_REASON_MAX_LENGTH
    )
      return
    submitting.value = true
    try {
      const approving = decision.value === 'approve'
      const submit = approving ? approveProduct : rejectProduct
      const result = await submit(product.id, { reason })
      if (result.id !== product.id || result.status !== (approving ? 'ON_SALE' : 'REJECTED')) {
        throw new Error('审核状态未更新，请刷新后重试')
      }
      reviewOpen.value = false
      void message.success(approving ? '审核已通过，商品已上架' : '商品已驳回，审核意见已提交')
      await refresh(toReviewProduct(result))
    } catch (error) {
      showError(error)
      const normalized = normalizeError(error)
      if (normalized.status === 409 || REVIEW_CONFLICT_CODES.includes(normalized.code ?? '')) {
        reviewOpen.value = false
        await refresh()
      }
    } finally {
      submitting.value = false
    }
  }

  return { selectedProduct, decision, reviewOpen, submitting, openReview, submitReview }
}
