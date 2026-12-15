import type { ReviewProduct } from '@/modules/product-review'

export interface ManagedProduct extends ReviewProduct {
  categoryName: string | null
  createdAt: string | null
}
