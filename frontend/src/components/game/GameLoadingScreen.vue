<script setup lang="ts">
import DragonLogo from '@/components/ui/DragonLogo.vue'

defineProps<{
  message: string
}>()
</script>

<template>
  <div class="flex-1 flex items-center justify-center">
    <div class="flex flex-col items-center gap-4 animate-fade-in-up">
      <DragonLogo />
      <p class="text-sm text-muted font-body italic">{{ message }}</p>
    </div>
  </div>
</template>
