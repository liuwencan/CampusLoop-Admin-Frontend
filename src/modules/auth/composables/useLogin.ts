import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { sendPhoneCode } from '@/api/auth/auth.api'
import { showError } from '@/services/http/error'
import { useAuthStore } from '@/modules/auth/stores/auth.store'
import { CODE_COOLDOWN_SECONDS, PHONE_PATTERN } from '@/modules/auth/auth.constants'
import type { LoginFields, LoginMode } from '@/modules/auth/types/auth.types'

export function useLogin(onSuccess: () => void | Promise<void>) {
  const auth = useAuthStore()
  const mode = ref<LoginMode>('PHONE_CODE')
  const fields = reactive<LoginFields>({ phone: '', username: '', code: '', password: '' })
  const submitting = ref(false)
  const sendingCode = ref(false)
  const now = ref(Date.now())
  const cooldowns = reactive<Record<string, number>>({})
  const phone = computed(() => fields.phone.trim())
  const remainingSeconds = computed(() =>
    Math.max(0, Math.ceil(((cooldowns[phone.value] ?? 0) - now.value) / 1000)),
  )
  const canSendCode = computed(
    () =>
      PHONE_PATTERN.test(phone.value) &&
      !sendingCode.value &&
      !submitting.value &&
      remainingSeconds.value === 0,
  )
  let timer: ReturnType<typeof setInterval> | undefined

  onMounted(() => {
    timer = setInterval(() => {
      now.value = Date.now()
    }, 500)
  })
  onUnmounted(() => {
    if (timer) clearInterval(timer)
  })
  watch(mode, () => {
    fields.code = ''
    fields.password = ''
  })
  watch(phone, () => {
    fields.code = ''
  })

  async function requestCode(): Promise<void> {
    if (!canSendCode.value) return
    const requestedPhone = phone.value
    sendingCode.value = true
    try {
      await sendPhoneCode({ phone: requestedPhone })
      now.value = Date.now()
      cooldowns[requestedPhone] = now.value + CODE_COOLDOWN_SECONDS * 1000
      void message.success('验证码已发送，1 分钟内有效')
    } catch (error) {
      showError(error)
    } finally {
      sendingCode.value = false
    }
  }

  async function submit(): Promise<void> {
    if (submitting.value) return
    submitting.value = true
    try {
      await auth.signIn(mode.value, { ...fields })
      fields.code = ''
      fields.password = ''
      await onSuccess()
    } catch (error) {
      showError(error)
    } finally {
      submitting.value = false
    }
  }

  return {
    mode,
    fields,
    submitting,
    sendingCode,
    remainingSeconds,
    canSendCode,
    requestCode,
    submit,
  }
}
