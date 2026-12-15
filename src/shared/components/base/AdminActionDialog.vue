<script setup lang="ts">
import { nextTick, reactive, ref, watch } from 'vue'
import type { FormInstance } from 'ant-design-vue'
import type { Rule } from 'ant-design-vue/es/form'
import type { ActionValues, SelectOption } from '@/shared/types/admin'
import { ADMIN_REASON_MAX_LENGTH } from '@/shared/constants/admin'

const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    description?: string
    submitting: boolean
    options?: SelectOption[]
    secondaryOptions?: SelectOption[]
    selectionLabel?: string
    secondaryLabel?: string
    reasonRequired?: boolean
    danger?: boolean
  }>(),
  {
    reasonRequired: true,
    selectionLabel: '目标状态',
    secondaryLabel: '联动操作',
    description: '',
    options: undefined,
    secondaryOptions: undefined,
  },
)
const emit = defineEmits<{
  'update:open': [open: boolean]
  submit: [values: ActionValues]
  selectionChange: [selection: string]
}>()
const formRef = ref<FormInstance>()
const values = reactive<ActionValues>({ selection: '', secondary: '', reason: '' })
const rules: Record<string, Rule[]> = {
  selection: [{ required: true, message: '请选择目标状态' }],
  secondary: [{ required: true, message: '请选择处理操作' }],
  reason: [
    { required: true, whitespace: true, message: '请填写操作原因', trigger: 'blur' },
    { max: ADMIN_REASON_MAX_LENGTH, message: '原因最多 500 字', trigger: 'blur' },
  ],
}
watch(
  () => props.open,
  async (open) => {
    if (!open) return
    values.selection = props.options?.[0]?.value ?? ''
    values.secondary = props.secondaryOptions?.[0]?.value ?? ''
    values.reason = ''
    await nextTick()
    formRef.value?.clearValidate()
  },
)
watch(
  () => values.selection,
  (value) => emit('selectionChange', value),
)
watch(
  () => props.secondaryOptions,
  (options) => {
    if (!options?.some((option) => option.value === values.secondary))
      values.secondary = options?.[0]?.value ?? ''
  },
)
async function submit(): Promise<void> {
  if (props.submitting) return
  try {
    await formRef.value?.validate()
  } catch {
    return
  }
  emit('submit', { ...values, reason: values.reason.trim() })
}
</script>

<template>
  <a-modal
    :open="open"
    :title="title"
    :confirm-loading="submitting"
    :closable="!submitting"
    :keyboard="!submitting"
    :mask-closable="false"
    :cancel-button-props="{ disabled: submitting }"
    :ok-button-props="{ danger }"
    ok-text="确认提交"
    cancel-text="取消"
    @ok="submit"
    @cancel="emit('update:open', false)"
    ><p class="action-description">{{ description }}</p>
    <a-form
      ref="formRef"
      :model="values"
      :rules="rules"
      layout="vertical"
      :required-mark="false"
      :disabled="submitting"
      @finish="submit"
      ><a-form-item
        v-if="options"
        :label="selectionLabel"
        name="selection"
        html-for="admin-action-selection"
        ><a-select
          id="admin-action-selection"
          v-model:value="values.selection"
          :options="options" /></a-form-item
      ><a-form-item
        v-if="secondaryOptions"
        :label="secondaryLabel"
        name="secondary"
        html-for="admin-action-secondary"
        ><a-select
          id="admin-action-secondary"
          v-model:value="values.secondary"
          :options="secondaryOptions" /></a-form-item
      ><a-form-item
        v-if="reasonRequired"
        label="操作原因"
        name="reason"
        html-for="admin-action-reason"
        ><a-textarea
          id="admin-action-reason"
          v-model:value="values.reason"
          :maxlength="ADMIN_REASON_MAX_LENGTH"
          :rows="4"
          show-count
          placeholder="请输入原因，最多 500 字" /></a-form-item
      ><button type="submit" hidden>提交</button></a-form
    ></a-modal
  >
</template>
