<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import AuthLayout from '@/layouts/AuthLayout.vue'
import LoginForm from '@/modules/auth/components/LoginForm.vue'
import { getSafeRedirect } from '@/router/guards'

const route = useRoute()
const router = useRouter()
function onLoginSuccess(): void {
  void router.replace(getSafeRedirect(router, route.query.redirect))
}
</script>

<template>
  <AuthLayout><LoginForm @success="onLoginSuccess" /></AuthLayout>
</template>
