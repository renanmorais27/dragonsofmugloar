<script setup lang="ts">
import { onErrorCaptured } from 'vue'
import { useToast } from '@nuxt/ui/composables/useToast'
import { isApiError } from '@/services/api'
import { TOAST_DURATION } from '@/constants/ui'

const toast = useToast()

onErrorCaptured((err) => {
  toast.add({
    title: 'Unexpected error',
    description: isApiError(err) ? err.detail : (err?.message ?? 'Something went wrong'),
    color: 'error',
    icon: 'i-lucide-circle-alert',
  })
  return false
})
</script>

<template>
  <UApp :toaster="{ duration: TOAST_DURATION }">
    <RouterView />
  </UApp>
</template>
