<script setup lang="ts">
import { useCursorAnchor } from '@/composables/useCursorAnchor'
import { CURSOR_TOOLTIP_UI } from '@/constants/ui'

defineProps<{
  open?: boolean
}>()

const { reference, onPointerMove } = useCursorAnchor()
</script>

<template>
  <UTooltip
    :reference="reference"
    :open="open"
    :content="{ side: 'top', sideOffset: 16, updatePositionStrategy: 'always' }"
    :delay-duration="0"
    :ui="CURSOR_TOOLTIP_UI"
  >
    <div @pointermove="onPointerMove">
      <slot />
    </div>
    <template #content>
      <slot name="content" />
    </template>
  </UTooltip>
</template>
