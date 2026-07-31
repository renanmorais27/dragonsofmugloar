<script setup lang="ts">
defineProps<{
  message: string
}>()
</script>

<template>
  <div
    class="fixed inset-0 z-40 flex items-center justify-center bg-default/10 dark:bg-default/20 backdrop-blur-[1px] cursor-wait"
  >
    <div class="paper-panel px-5 py-3 flex items-center gap-3 shadow-lg">
      <UIcon name="i-lucide-loader-2" class="size-5 text-primary animate-spin shrink-0" />
      <span class="text-sm font-body text-highlighted select-none">{{ message }}</span>
    </div>
  </div>
</template>
