<script setup lang="ts">
import { computed } from 'vue'
import type { Reputation } from '@/types/game'
import { REPUTATION_FIELDS, REPUTATION_DESCRIPTIONS } from '@/constants/fields'
import { TOOLTIP_UI } from '@/constants/ui'

const props = defineProps<{
  reputation: Reputation | null
}>()

const repKeys = Object.keys(REPUTATION_FIELDS) as (keyof typeof REPUTATION_FIELDS)[]

const stats = computed(() =>
  repKeys.map((key) => ({
    key,
    parts: props.reputation
      ? REPUTATION_DESCRIPTIONS[key].known(props.reputation[key])
      : REPUTATION_DESCRIPTIONS[key].unknown,
  })),
)
</script>

<template>
  <div class="flex items-center gap-1.5">
    <template v-for="stat in stats" :key="stat.key">
      <UTooltip :delay-duration="0" :ui="TOOLTIP_UI" :content="{ side: 'bottom', sideOffset: 8 }">
        <span
          class="inline-flex items-center gap-1 rounded paper-stamp px-1.5 py-0.5 text-xs font-bold font-heading"
          role="status"
        >
          <UIcon :name="REPUTATION_FIELDS[stat.key].icon" class="size-3" />
          <span :class="{ 'blur-sm select-none': props.reputation === null }">{{
            props.reputation ? props.reputation[stat.key].toFixed(2) : '0.00'
          }}</span>
        </span>
        <template #content>
          <span
            >{{ stat.parts.prefix }}<strong>{{ stat.parts.emphasized }}</strong
            >{{ stat.parts.suffix }}</span
          >
        </template>
      </UTooltip>
    </template>
  </div>
</template>
