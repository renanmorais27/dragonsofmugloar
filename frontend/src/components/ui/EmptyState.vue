<script setup lang="ts">
defineProps<{
  message: string
}>()
</script>

<template>
  <div class="flex items-center justify-center py-8 px-4">
    <p class="text-sm text-muted">{{ message }}</p>
  </div>
</template>
