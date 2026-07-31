<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: string
  }>(),
  {
    size: 'size-14',
  },
)
</script>

<template>
  <div class="relative">
    <UIcon name="game-icons:spiked-dragon-head" :class="[size, 'text-error']" />
    <UIcon
      name="game-icons:dragon-breath"
      class="size-8 text-error animate-pulse absolute -bottom-3 -right-6"
    />
  </div>
</template>
