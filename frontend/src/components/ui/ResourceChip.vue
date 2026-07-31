<script setup lang="ts">
import { computed } from 'vue'
import { ORACLE_FIELDS } from '@/constants/fields'
import { PLAYER_FIELDS } from '@/constants/fields'

const props = withDefaults(
  defineProps<{
    value: number
    icon?: string
    tone?: 'success' | 'error'
    suggested?: boolean
    oracle?: string | null
  }>(),
  {
    icon: PLAYER_FIELDS.gold.icon,
    tone: 'success',
    suggested: false,
    oracle: null,
  },
)

const toneClasses = computed(() => {
  if (props.tone === 'error') {
    return 'bg-error/10 border-error/20 text-error'
  }
  return 'bg-success/10 border-success/20 text-success'
})

const oracleKey = computed(() =>
  props.oracle && ORACLE_FIELDS[props.oracle as keyof typeof ORACLE_FIELDS]
    ? (props.oracle as keyof typeof ORACLE_FIELDS)
    : null,
)
</script>

<template>
  <span
    class="flex items-center gap-1.5 rounded-md paper-stamp px-3 py-1.5 self-center"
    :class="toneClasses"
  >
    <UIcon
      v-if="suggested && oracleKey"
      name="mingcute:sparkles-3-line"
      class="size-4 text-primary"
    />
    <UIcon :name="icon" class="size-4" />
    <span class="text-sm font-bold font-heading tabular-nums"
      >{{ value > 0 ? '+' : '' }}{{ value }}</span
    >
  </span>
</template>
