import { afterEach, describe, expect, it, vi } from 'vitest'
import { message } from 'ant-design-vue'
import { approveProduct, rejectProduct } from '@/api/product-review/product-review.api'
import type { ReviewProductDto } from '@/api/product-review/product-review.dto'
import { toReviewProduct } from '@/modules/product-review/product-review.adapter'
import { useProductReviews } from '@/modules/product-review/composables/useProductReviews'
import { AppError } from '@/services/http/error'

vi.mock('@/api/product-review/product-review.api', () => ({
  approveProduct: vi.fn(),
  rejectProduct: vi.fn(),
}))
const product: ReviewProductDto = {
  id: 30001,
  sellerId: 10001,
  categoryId: 1,
  title: '高等数学教材',
  description: '九成新',
  price: 25,
  conditionLevel: '良好',
  status: 'PENDING_REVIEW',
  imageUrls: [],
}
const pending = toReviewProduct(product)
const refresh = vi.fn(async () => {})
afterEach(() => {
  vi.clearAllMocks()
  message.destroy()
})

describe('商品审核流程', () => {
  it('非待审商品不能审核，审核结果须与入口一致，原因不能为空或超长', async () => {
    const state = useProductReviews(refresh)
    state.openReview({ ...pending, status: 'ON_SALE' }, 'approve')
    expect(state.reviewOpen.value).toBe(false)
    state.openReview(pending, 'reject')
    await state.submitReview({ decision: 'approve', reason: '依据' })
    for (const reason of [' ', '字'.repeat(501)])
      await state.submitReview({ decision: 'reject', reason })
    expect(approveProduct).not.toHaveBeenCalled()
    expect(rejectProduct).not.toHaveBeenCalled()
  })
  it.each(['approve', 'reject'] as const)('%s 成功后通知列表更新对应商品', async (decision) => {
    const state = useProductReviews(refresh)
    state.openReview(pending, decision)
    const status = decision === 'approve' ? 'ON_SALE' : 'REJECTED'
    const request = decision === 'approve' ? approveProduct : rejectProduct
    vi.mocked(request).mockResolvedValueOnce({ ...product, status })
    await state.submitReview({ decision, reason: ' 审核依据 ' })
    expect(request).toHaveBeenCalledWith(30001, { reason: '审核依据' })
    expect(refresh).toHaveBeenCalledWith(expect.objectContaining({ id: 30001, status }))
    expect(state.reviewOpen.value).toBe(false)
  })
  it('网络失败保留弹窗，状态冲突关闭弹窗并刷新', async () => {
    const state = useProductReviews(refresh)
    state.openReview(pending, 'approve')
    vi.mocked(approveProduct)
      .mockRejectedValueOnce(new Error('网络异常'))
      .mockRejectedValueOnce(new AppError('已被处理', 'RESOURCE_CONFLICT', 409))
    await state.submitReview({ decision: 'approve', reason: '审核依据' })
    expect(state.reviewOpen.value).toBe(true)
    expect(refresh).not.toHaveBeenCalled()
    await state.submitReview({ decision: 'approve', reason: '审核依据' })
    expect(state.reviewOpen.value).toBe(false)
    expect(refresh).toHaveBeenCalledWith()
  })
  it('提交中拦截重复操作', async () => {
    const state = useProductReviews(refresh)
    state.openReview(pending, 'approve')
    vi.mocked(approveProduct).mockResolvedValueOnce({ ...product, status: 'ON_SALE' })
    const submission = { decision: 'approve', reason: '依据' } as const
    await Promise.all([state.submitReview(submission), state.submitReview(submission)])
    expect(approveProduct).toHaveBeenCalledOnce()
    expect(state.submitting.value).toBe(false)
  })
})
