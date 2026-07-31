<script setup lang="ts">
import { computed } from 'vue'
import type { Player } from '@/types/game'
import { PLAYER_FIELDS, STAT_DESCRIPTIONS } from '@/constants/fields'
import { TOOLTIP_UI } from '@/constants/ui'

const props = defineProps<{
  player: Player
}>()

const playerKeys = Object.keys(PLAYER_FIELDS) as (keyof typeof PLAYER_FIELDS)[]

const stats = computed(() =>
  playerKeys.map((key) => ({
    key,
    parts: STAT_DESCRIPTIONS[key](props.player[key]),
  })),
)
</script>

<template>
  <div class="flex-1 flex items-center justify-center gap-2 lg:gap-3">
    <template v-for="(stat, idx) in stats" :key="stat.key">
      <div v-if="idx > 0" class="w-px h-6 bg-default/40 shrink-0" />
      <UTooltip :delay-duration="0" :ui="TOOLTIP_UI" :content="{ side: 'bottom', sideOffset: 8 }">
        <div class="flex flex-col items-center gap-0 min-w-8 lg:min-w-10" role="status">
          <span class="text-[11px] text-default/50 font-bold font-heading leading-none">{{
            PLAYER_FIELDS[stat.key].label
          }}</span>
          <div class="flex items-center gap-1">
            <UIcon
              :name="PLAYER_FIELDS[stat.key].icon"
              :class="['size-3.5', PLAYER_FIELDS[stat.key].color]"
            />
            <span class="text-sm font-bold font-heading tabular-nums">{{
              props.player[stat.key]
            }}</span>
          </div>
        </div>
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
