<script setup lang="ts">
import { nextTick, reactive, ref, watch } from 'vue'
import type { FormInstance } from 'ant-design-vue'
import type { Rule } from 'ant-design-vue/es/form'
import type { Category, CategoryFormValues } from '@/modules/category/types/category.types'
import {
  CATEGORY_NAME_MAX_LENGTH,
  CATEGORY_SORT_MAX,
  CATEGORY_SORT_MIN,
} from '@/modules/category/category.constants'

const props = defineProps<{ open: boolean; category: Category | null; saving: boolean }>()
const emit = defineEmits<{ 'update:open': [open: boolean]; save: [values: CategoryFormValues] }>()
const formRef = ref<FormInstance>()
const values = reactive<CategoryFormValues>({ name: '', sortOrder: 0, enabled: true })
const rules: Record<string, Rule[]> = {
  name: [
    { required: true, whitespace: true, message: '请输入分类名称', trigger: 'blur' },
    { max: CATEGORY_NAME_MAX_LENGTH, message: '分类名称不能超过 64 个字符', trigger: 'blur' },
  ],
  sortOrder: [
    {
      required: true,
      type: 'integer',
      min: CATEGORY_SORT_MIN,
      max: CATEGORY_SORT_MAX,
      message: '请输入有效的整数排序值',
      trigger: 'change',
    },
  ],
  enabled: [{ required: true, type: 'boolean', message: '请选择启用状态' }],
}
watch(
  () => props.open,
  async (open) => {
    if (!open) return
    Object.assign(
      values,
      props.category
        ? {
            name: props.category.name,
            sortOrder: props.category.sortOrder,
            enabled: props.category.enabled,
          }
        : { name: '', sortOrder: 0, enabled: true },
    )
    await nextTick()
    formRef.value?.clearValidate()
  },
)

async function submit(): Promise<void> {
  if (props.saving) return
  try {
    await formRef.value?.validate()
  } catch {
    return
  }
  emit('save', { ...values })
}
</script>

<template>
  <a-modal
    :open="open"
    :title="category ? '编辑分类' : '新增分类'"
    :confirm-loading="saving"
    :closable="!saving"
    :mask-closable="false"
    :keyboard="!saving"
    :cancel-button-props="{ disabled: saving }"
    ok-text="保存"
    cancel-text="取消"
    :width="460"
    @ok="submit"
    @cancel="emit('update:open', false)"
  >
    <a-form
      ref="formRef"
      :model="values"
      :rules="rules"
      layout="vertical"
      :required-mark="false"
      :disabled="saving"
      class="category-editor"
      @finish="submit"
    >
      <a-form-item label="分类名称" name="name" html-for="category-name"
        ><a-input
          id="category-name"
          v-model:value="values.name"
          placeholder="例如：教材教辅"
          :maxlength="CATEGORY_NAME_MAX_LENGTH"
          show-count
      /></a-form-item>
      <a-form-item
        label="排序值"
        name="sortOrder"
        html-for="category-sort"
        extra="数值越小越靠前，相同排序值按分类 ID 排列。"
        ><a-input-number
          id="category-sort"
          v-model:value="values.sortOrder"
          :min="CATEGORY_SORT_MIN"
          :max="CATEGORY_SORT_MAX"
          :precision="0"
          class="sort-input"
      /></a-form-item>
      <a-form-item
        label="启用状态"
        name="enabled"
        extra="停用后，该分类将不再出现在前台公开分类中。"
        ><a-switch
          v-model:checked="values.enabled"
          checked-children="启用"
          un-checked-children="停用"
          aria-label="启用状态"
      /></a-form-item>
      <button type="submit" hidden>保存</button>
    </a-form>
  </a-modal>
</template>

<style scoped>
.category-editor {
  padding-top: 22px;
}
.sort-input {
  width: 100%;
}
.category-editor :deep(.ant-form-item-extra) {
  padding-top: 6px;
  color: var(--color-muted);
  font-size: 12px;
}
</style>
