<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { FormInstance } from 'ant-design-vue'
import type { Rule } from 'ant-design-vue/es/form'
import { ArrowRightOutlined, LockOutlined, SafetyCertificateOutlined } from '@ant-design/icons-vue'
import { useLogin } from '@/modules/auth/composables/useLogin'
import { CODE_PATTERN, LOGIN_TABS, PHONE_PATTERN } from '@/modules/auth/auth.constants'

const emit = defineEmits<{ success: [] }>()
const formRef = ref<FormInstance>()
const {
  mode,
  fields,
  submitting,
  sendingCode,
  remainingSeconds,
  canSendCode,
  requestCode,
  submit,
} = useLogin(() => emit('success'))
const isCodeLogin = computed(() => mode.value === 'PHONE_CODE')
const isUsernameLogin = computed(() => mode.value === 'USERNAME_PASSWORD')
const rules = computed<Record<string, Rule[]>>(() => ({
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: PHONE_PATTERN, message: '请输入有效的中国大陆 11 位手机号', trigger: 'blur' },
  ],
  username: [
    { required: true, whitespace: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 64, message: '用户名长度为 3–64 个字符', trigger: 'blur' },
  ],
  code: [
    { required: true, message: '请输入短信验证码', trigger: 'blur' },
    { pattern: CODE_PATTERN, message: '验证码为 6 位数字', trigger: 'blur' },
  ],
  password: [
    { required: true, whitespace: true, message: '请输入密码', trigger: 'blur' },
    { min: 8, max: 72, message: '密码长度为 8–72 个字符', trigger: 'blur' },
  ],
}))
watch(mode, () => formRef.value?.clearValidate())
</script>

<template>
  <div class="login-form">
    <div class="login-form__eyebrow">
      <span class="login-form__eyebrow-line"></span> CAMPUSLOOP ADMIN
    </div>
    <header class="login-form__header">
      <h2>欢迎来到循物</h2>
      <p>登录管理账号，一起守护校园好物的每一次流转。</p>
    </header>
    <a-tabs v-model:active-key="mode" class="login-tabs" :animated="false" :tab-bar-gutter="28">
      <a-tab-pane
        v-for="tab in LOGIN_TABS"
        :key="tab.key"
        :tab="tab.label"
        :disabled="submitting"
      />
    </a-tabs>
    <a-form
      ref="formRef"
      :model="fields"
      :rules="rules"
      layout="vertical"
      :required-mark="false"
      :disabled="submitting"
      @finish="submit"
    >
      <a-form-item v-if="isUsernameLogin" label="用户名" name="username" html-for="username">
        <a-input
          id="username"
          v-model:value="fields.username"
          placeholder="请输入管理员用户名"
          autocomplete="username"
          :maxlength="64"
          allow-clear
        />
      </a-form-item>
      <a-form-item v-else label="手机号" name="phone" html-for="phone">
        <a-input
          id="phone"
          v-model:value="fields.phone"
          placeholder="请输入中国大陆 11 位手机号"
          autocomplete="tel-national"
          inputmode="tel"
          :maxlength="11"
          allow-clear
        >
          <template #prefix><span class="phone-prefix">+86</span></template>
        </a-input>
      </a-form-item>
      <template v-if="isCodeLogin">
        <a-form-item
          label="短信验证码"
          name="code"
          html-for="code"
          class="code-item"
          extra="验证码 1 分钟内有效，请及时填写。"
        >
          <div class="code-field">
            <a-input
              id="code"
              v-model:value="fields.code"
              aria-label="短信验证码"
              placeholder="请输入 6 位验证码"
              autocomplete="one-time-code"
              inputmode="numeric"
              :maxlength="6"
            />
            <a-button
              class="code-button"
              :disabled="!canSendCode"
              :loading="sendingCode"
              @click="requestCode"
              >{{ remainingSeconds > 0 ? `${remainingSeconds}s 后重试` : '获取验证码' }}</a-button
            >
          </div>
        </a-form-item>
      </template>
      <a-form-item
        v-else
        label="密码"
        name="password"
        html-for="password"
        class="password-item"
        extra="忘记密码？可使用短信验证码登录。"
      >
        <a-input-password
          id="password"
          v-model:value="fields.password"
          placeholder="请输入登录密码"
          autocomplete="current-password"
          :maxlength="72"
        >
          <template #prefix><LockOutlined class="password-icon" /></template>
        </a-input-password>
      </a-form-item>
      <a-button class="login-button" type="primary" html-type="submit" block :loading="submitting"
        ><span>{{ submitting ? '正在登录' : '登 录' }}</span
        ><ArrowRightOutlined v-if="!submitting"
      /></a-button>
    </a-form>
    <div class="login-form__security">
      <SafetyCertificateOutlined /><span>仅限授权管理员访问，保障平台安全有序运行</span>
    </div>
  </div>
</template>

<style scoped>
.login-form__eyebrow {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
  color: var(--color-muted);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 1.8px;
}
.login-form__eyebrow-line {
  width: 20px;
  height: 2px;
  background: var(--color-primary);
}
.login-form__header h2 {
  margin: 0 0 10px;
  color: var(--color-ink);
  font-size: 27px;
  font-weight: 650;
  line-height: 1.5;
  letter-spacing: -0.7px;
}
.login-form__header p {
  margin: 0;
  color: var(--color-muted);
  font-size: 13px;
  line-height: 1.8;
}
.login-tabs {
  margin-top: 32px;
}
.login-tabs :deep(.ant-tabs-nav) {
  margin-bottom: 25px;
}
.login-tabs :deep(.ant-tabs-tab) {
  padding: 0 0 14px;
  font-size: 13px;
}
.login-tabs :deep(.ant-tabs-tab-active .ant-tabs-tab-btn) {
  font-weight: 500;
}
.login-tabs :deep(.ant-tabs-content-holder) {
  display: none;
}
.login-form :deep(.ant-form-item) {
  margin-bottom: 23px;
}
.login-form :deep(.ant-form-item-label) {
  padding-bottom: 8px;
}
.login-form :deep(.ant-form-item-label > label) {
  color: var(--color-ink);
  font-size: 12px;
}
.login-form :deep(.ant-input),
.login-form :deep(.ant-input-affix-wrapper) {
  font-size: 13px;
}
.login-form :deep(.ant-input::placeholder) {
  color: var(--color-muted);
  opacity: 0.7;
}
.phone-prefix {
  display: inline-block;
  margin-right: 9px;
  padding-right: 11px;
  border-right: 1px solid var(--color-line);
  color: var(--color-muted);
  font-size: 13px;
  line-height: 20px;
}
.code-field {
  display: flex;
  gap: 10px;
}
.code-field > .ant-input {
  min-width: 0;
  flex: 1;
}
.code-button {
  width: 126px;
  flex-shrink: 0;
  font-size: 12px;
}
.code-button:not(:disabled) {
  border-color: var(--color-line);
  background: var(--color-primary-soft);
  color: var(--color-primary);
}
.login-form :deep(.ant-form-item-extra) {
  padding-top: 8px;
  color: var(--color-muted);
  font-size: 11px;
  line-height: 1.7;
}
.password-icon {
  margin-right: 5px;
  color: var(--color-muted);
}
.login-form :deep(.code-item),
.login-form :deep(.password-item) {
  margin-bottom: 27px;
}
.login-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  height: 46px;
  font-size: 14px;
  font-weight: 500;
}
.login-button :deep(.anticon-arrow-right) {
  font-size: 13px;
}
.login-form__security {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin-top: 27px;
  padding-top: 22px;
  border-top: 1px solid var(--color-line);
  color: var(--color-muted);
  font-size: 11px;
  line-height: 1.8;
}
.login-form__security .anticon {
  font-size: 14px;
}
@media (max-width: 380px) {
  .login-tabs :deep(.ant-tabs-tab) {
    margin-left: 18px !important;
    font-size: 12px;
  }
  .login-tabs :deep(.ant-tabs-tab:first-child) {
    margin-left: 0 !important;
  }
  .code-button {
    width: 112px;
  }
  .login-form__header p {
    font-size: 12px;
  }
  .login-form__security {
    font-size: 10px;
  }
}
</style>
