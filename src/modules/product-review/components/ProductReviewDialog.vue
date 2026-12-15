<script setup lang="ts">
import { nextTick, reactive, ref, watch } from 'vue'
import type { FormInstance } from 'ant-design-vue'
import type { Rule } from 'ant-design-vue/es/form'
import { PictureOutlined } from '@ant-design/icons-vue'
import type {
  ReviewProduct,
  ReviewDecision,
  ReviewSubmission,
} from '@/modules/product-review/types/product-review.types'
import { REVIEW_REASON_MAX_LENGTH } from '@/modules/product-review/product-review.constants'

const props = defineProps<{
  open: boolean
  product: ReviewProduct | null
  decision: ReviewDecision
  submitting: boolean
}>()
const emit = defineEmits<{
  'update:open': [open: boolean]
  submit: [submission: ReviewSubmission]
}>()
const formRef = ref<FormInstance>()
const failedImages = ref<string[]>([])
const values = reactive({ reason: '' })
const rules: Record<string, Rule[]> = {
  reason: [
    { required: true, whitespace: true, message: '请填写审核意见', trigger: 'blur' },
    { max: REVIEW_REASON_MAX_LENGTH, message: '审核意见不能超过 500 个字符', trigger: 'blur' },
  ],
}
watch(
  () => props.open,
  async (open) => {
    if (!open) return
    values.reason = ''
    failedImages.value = []
    await nextTick()
    formRef.value?.clearValidate()
  },
)
async function submit(): Promise<void> {
  if (props.submitting || !props.open || props.product?.status !== 'PENDING_REVIEW') return
  try {
    await formRef.value?.validate()
  } catch {
    return
  }
  emit('submit', { decision: props.decision, reason: values.reason.trim() })
}
</script>

<template>
  <a-modal
    :open="open"
    :title="decision === 'approve' ? '通过审核并上架' : '驳回商品审核'"
    :width="720"
    :confirm-loading="submitting"
    :closable="!submitting"
    :keyboard="!submitting"
    :mask-closable="false"
    :cancel-button-props="{ disabled: submitting }"
    :ok-button-props="{ danger: decision === 'reject' }"
    :ok-text="decision === 'approve' ? '确认通过' : '确认驳回'"
    cancel-text="取消"
    @ok="submit"
    @cancel="emit('update:open', false)"
  >
    <div v-if="product" class="review-dialog">
      <header class="product-heading">
        <h3>{{ product.title }}</h3>
        <span>商品 #{{ product.id }}</span>
      </header>
      <div class="product-meta">
        <span>发布者 ID：{{ product.sellerId }}</span
        ><span>分类：{{ product.categoryName || '—' }}</span
        ><span>成色：{{ product.condition }}</span
        ><strong>¥ {{ product.price.toFixed(2) }}</strong>
      </div>
      <section class="product-description">
        <h4>商品描述</h4>
        <p>{{ product.description || '暂无描述' }}</p>
      </section>
      <section class="product-images">
        <h4>商品图片</h4>
        <a-image-preview-group v-if="product.images.length"
          ><div class="image-grid">
            <template v-for="(url, index) in product.images" :key="`${url}-${index}`"
              ><span v-if="failedImages.includes(url)" class="image-unavailable"
                ><PictureOutlined />图片加载失败</span
              ><a-image
                v-else
                :src="url"
                :width="100"
                :height="100"
                :alt="`${product.title} 图片 ${index + 1}`"
                @error="failedImages.push(url)"
            /></template></div
        ></a-image-preview-group>
        <p v-else class="image-note">
          <PictureOutlined />
          {{ product.unavailableImageCount ? '商品图片暂不可用' : '暂无商品图片' }}
        </p>
        <p v-if="product.unavailableImageCount && product.images.length" class="image-note">
          部分商品图片暂不可用
        </p>
      </section>
      <a-form
        ref="formRef"
        :model="values"
        :rules="rules"
        layout="vertical"
        :required-mark="false"
        :disabled="submitting"
        class="decision-form"
        @finish="submit"
      >
        <a-form-item label="审核意见" name="reason" html-for="review-reason"
          ><a-textarea
            id="review-reason"
            v-model:value="values.reason"
            :maxlength="REVIEW_REASON_MAX_LENGTH"
            :rows="3"
            show-count
            placeholder="请输入审核意见，最多 500 个字符"
        /></a-form-item>
        <button type="submit" hidden>提交审核</button>
      </a-form>
    </div>
  </a-modal>
</template>

<style scoped>
.review-dialog {
  padding-top: 18px;
}
.product-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}
.product-heading h3 {
  margin: 0;
  font-size: 18px;
  overflow-wrap: anywhere;
}
.product-heading > span {
  flex-shrink: 0;
  color: var(--color-muted);
  font-size: 12px;
}
.product-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 20px;
  margin-top: 16px;
  font-size: 12px;
  color: var(--color-muted);
}
.product-meta strong {
  color: var(--color-primary);
  font-size: 17px;
}
.product-description,
.product-images {
  margin-top: 22px;
}
h4 {
  margin: 0 0 10px;
  font-size: 13px;
  font-weight: 600;
}
.product-description p {
  max-height: 200px;
  overflow: auto;
  margin: 0;
  padding: 14px;
  border-radius: 8px;
  background: var(--color-content);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-size: 13px;
  line-height: 1.8;
}
.image-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.image-grid :deep(.ant-image-img) {
  border-radius: 8px;
  object-fit: cover;
}
.image-note,
.image-unavailable {
  color: var(--color-muted);
  font-size: 12px;
}
.image-unavailable {
  display: grid;
  place-content: center;
  gap: 8px;
  width: 100px;
  height: 100px;
  border: 1px solid var(--color-line);
  border-radius: 8px;
  text-align: center;
}
.decision-form {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--color-line);
}
@media (max-width: 760px) {
  .product-heading {
    flex-wrap: wrap;
    gap: 8px;
  }
  .product-heading h3 {
    font-size: 16px;
  }
}
</style>
