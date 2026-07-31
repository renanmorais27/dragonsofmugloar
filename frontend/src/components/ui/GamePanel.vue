<script setup lang="ts">
defineProps<{
  icon?: string
  title?: string
}>()
</script>

<template>
  <div class="paper-panel flex flex-col min-h-0">
    <div
      v-if="title || $slots.extra"
      class="px-5 py-2.5 border-b paper-divider flex items-center gap-2"
    >
      <UIcon v-if="icon" :name="icon" class="size-6 text-primary" />
      <span v-if="title" class="text-sm font-heading font-bold text-highlighted">{{ title }}</span>
      <div v-if="$slots.extra" class="ml-auto">
        <slot name="extra" />
      </div>
    </div>
    <div class="overflow-y-auto overflow-x-hidden">
      <slot />
    </div>
  </div>
</template>
