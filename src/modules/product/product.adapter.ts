import type { AdminProductDto } from '@/api/product/product.dto'
import type { ManagedProduct } from '@/modules/product/types/product.types'
import { toReviewProduct } from '@/modules/product-review'
import type { ResourceDetail } from '@/shared/types/admin'
import { ITEM_STATUS_LABELS } from '@/shared/constants/admin'
import { dateTime, money } from '@/shared/utils/admin'
import { resolveAssetUrl } from '@/shared/utils/asset'
export function toManagedProduct(dto: AdminProductDto): ManagedProduct {
  return {
    ...toReviewProduct(dto),
    categoryName: dto.categoryName?.trim() || null,
    createdAt: dto.createdAt,
  }
}
export function toProductDetail(dto: AdminProductDto): ResourceDetail {
  return {
    title: `商品详情 #${dto.id}`,
    sections: [
      {
        title: '商品资料',
        fields: [
          { label: '商品名称', value: dto.title },
          { label: '描述', value: dto.description },
          { label: '发布者 ID', value: dto.sellerId },
          { label: '分类名称', value: dto.categoryName?.trim() || null },
          { label: '分类 ID', value: dto.categoryId },
          { label: '价格', value: money(dto.price) },
          { label: '成色', value: dto.conditionLevel },
          { label: '状态', value: ITEM_STATUS_LABELS[dto.status] },
          { label: '交易方式', value: dto.tradeMethod === 'MEETUP' ? '校内面交' : dto.tradeMethod },
          { label: '交接地点', value: dto.meetupLocation },
          { label: '发布时间', value: dateTime(dto.createdAt) },
          { label: '更新时间', value: dateTime(dto.updatedAt) },
        ],
      },
    ],
    images: dto.imageUrls.map(resolveAssetUrl).filter(Boolean),
  }
}
