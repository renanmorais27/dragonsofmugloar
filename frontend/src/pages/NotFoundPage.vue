<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="h-dvh flex items-center justify-center p-4">
    <div class="w-full max-w-sm flex flex-col items-center gap-6 text-center">
      <div class="flex flex-col items-center gap-3 animate-fade-in-up">
        <UIcon name="i-lucide-compass" class="size-14 text-muted" />
        <h1 class="text-2xl font-heading font-bold text-highlighted">Page Not Found</h1>
        <p class="text-sm font-body italic text-highlighted/60">
          The chronicles do not speak of this place.
        </p>
      </div>
      <UButton
        label="Go Home"
        icon="i-lucide-home"
        color="primary"
        variant="solid"
        size="lg"
        @click="router.push('/')"
      />
    </div>
  </div>
</template>
