import type { ReviewProductDto } from '@/api/product-review/product-review.dto'
import type { ReviewProduct } from '@/modules/product-review/types/product-review.types'
import { resolveAssetUrl } from '@/shared/utils/asset'

export function resolveReviewImage(value: string): string {
  return resolveAssetUrl(value)
}

export function toReviewProduct(dto: ReviewProductDto): ReviewProduct {
  const images = dto.imageUrls.map(resolveReviewImage).filter(Boolean)
  return {
    id: dto.id,
    sellerId: dto.sellerId,
    categoryId: dto.categoryId,
    title: dto.title,
    description: dto.description,
    price: dto.price,
    condition: dto.conditionLevel,
    status: dto.status,
    images,
    unavailableImageCount: dto.imageUrls.length - images.length,
  }
}
