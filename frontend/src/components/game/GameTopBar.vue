<script setup lang="ts">
import type { Player, Reputation } from '@/types/game'
import { PLAYER_FIELDS } from '@/constants/fields'
import { TOOLTIP_UI } from '@/constants/ui'
import PlayerStats from '@/components/game/PlayerStats.vue'
import ReputationStats from '@/components/game/ReputationStats.vue'

defineProps<{
  player: Player
  reputation: Reputation | null
  investigating?: boolean
}>()

const emit = defineEmits<{
  goHome: []
  investigate: []
}>()
</script>

<template>
  <div class="paper-panel px-4 py-2.5 animate-fade-in-up">
    <div class="flex flex-wrap items-center gap-x-2 gap-y-2 lg:flex-nowrap">
      <div class="flex-1 flex items-center justify-start gap-2">
        <UTooltip text="Take a break. Return to the home page." :delay-duration="0">
          <UButton
            label="Go Home"
            icon="i-lucide-arrow-left"
            size="sm"
            color="neutral"
            variant="ghost"
            @click="emit('goHome')"
            class="overflow-hidden whitespace-nowrap transition-all duration-200 ease-in-out w-9 hover:w-24 shrink-0"
          />
        </UTooltip>
        <div
          class="size-8 rounded-lg border border-primary/30 bg-primary/10 flex items-center justify-center"
        >
          <UIcon name="game-icons:spiked-dragon-head" class="size-5 text-error" />
        </div>
        <h1 class="min-w-0 truncate text-sm font-heading font-bold text-highlighted leading-tight">
          Dragons of Mugloar
        </h1>
        <UTooltip text="Magically change the time of the day." :delay-duration="0">
          <UColorModeButton />
        </UTooltip>
      </div>

      <div class="w-px h-6 bg-default/40 shrink-0 hidden lg:block" />

      <PlayerStats :player="player" />

      <div class="w-px h-6 bg-default/40 shrink-0 hidden lg:block" />

      <div class="flex-1 flex items-center justify-end gap-1.5">
        <ReputationStats :reputation="reputation" />
        <UTooltip :delay-duration="0" :ui="TOOLTIP_UI" :content="{ side: 'bottom', sideOffset: 8 }">
          <UButton
            label="Investigate"
            icon="game-icons:magnifying-glass"
            size="xs"
            variant="outline"
            :loading="investigating"
            @click="emit('investigate')"
          />
          <template #content>
            You will investigate what the <strong>people</strong>, the <strong>state</strong>, and
            the <strong>underworld</strong> think about you.
            <strong :class="PLAYER_FIELDS.turn.color">1</strong>
            <UIcon
              :name="PLAYER_FIELDS.turn.icon"
              class="size-3 inline-block align-middle"
              :class="PLAYER_FIELDS.turn.color"
            />
            shall pass.
          </template>
        </UTooltip>
      </div>
    </div>
  </div>
</template>
