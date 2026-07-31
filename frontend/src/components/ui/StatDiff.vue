<script setup lang="ts">
import type { StatDelta } from '@/types/stats'
import { REPUTATION_FIELDS } from '@/constants/fields'

defineProps<{
  deltas: StatDelta[]
}>()

function formatDelta(delta: number, key: string): string {
  return key in REPUTATION_FIELDS ? delta.toFixed(2) : String(delta)
}
</script>

<template>
  <div class="flex items-center gap-1.5 flex-wrap text-xs leading-relaxed">
    <template v-for="(d, i) in deltas" :key="d.key">
      <span v-if="i > 0" class="text-muted">·</span>
      <span class="font-bold tabular-nums text-muted">
        {{ d.delta > 0 ? '+' : '' }}{{ formatDelta(d.delta, d.key) }}
      </span>
      <UIcon :name="d.icon" :class="[d.color, 'size-3.5 shrink-0']" />
    </template>
  </div>
</template>
