import { afterEach, describe, expect, it, vi } from 'vitest'
import { resolveReviewImage } from '@/modules/product-review/product-review.adapter'

afterEach(() => vi.unstubAllEnvs())
describe('审核图片地址', () => {
  it('完整地址直出，旧对象键由可配置图片源解析', () => {
    vi.stubEnv('VITE_ITEM_IMAGE_BASE_URL', 'https://images.example.com/bucket/')
    expect(resolveReviewImage('https://images.example.com/1.jpg')).toBe(
      'https://images.example.com/1.jpg',
    )
    expect(resolveReviewImage('items/教材.jpg')).toBe(
      'https://images.example.com/bucket/items/%E6%95%99%E6%9D%90.jpg',
    )
    expect(resolveReviewImage('../secret.jpg')).toBe('')
  })
  it('缺少图片源时不拼接无效对象键', () => {
    vi.stubEnv('VITE_ITEM_IMAGE_BASE_URL', '')
    expect(resolveReviewImage('items/1.jpg')).toBe('')
    expect(resolveReviewImage('javascript:alert(1)')).toBe('')
  })
})
