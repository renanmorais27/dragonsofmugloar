<script setup lang="ts">
import { PLAYER_FIELDS } from '@/constants/fields'

const props = defineProps<{
  score?: number
  turn?: number
  level?: number
  loading?: boolean
}>()

const emit = defineEmits<{
  playAgain: []
  goHome: []
}>()

const open = defineModel<boolean>('open', { default: false })

const gameOverStats = ['score', 'turn', 'level'] as const
</script>

<template>
  <UModal v-model:open="open" :close="false" :dismissible="false">
    <template #body>
      <div class="flex flex-col items-center gap-6 py-6">
        <div class="flex flex-col items-center gap-3 animate-fade-in-up">
          <UIcon name="game-icons:cracked-shield" class="size-10 text-highlighted" />
          <span class="text-lg font-heading font-bold text-highlighted">Game Over</span>
        </div>

        <div class="space-y-6 text-center animate-fade-in-up animate-delay-1">
          <p class="font-body italic text-muted">Thy dragon hath fallen. The kingdom weeps.</p>
          <div class="grid grid-cols-3 gap-4">
            <div
              v-for="key in gameOverStats"
              :key="key"
              class="flex flex-col items-center gap-1 rounded paper-stamp p-3"
            >
              <UIcon
                :name="PLAYER_FIELDS[key].icon"
                :class="['size-5', PLAYER_FIELDS[key].color]"
              />
              <p class="text-xs font-body text-muted">{{ PLAYER_FIELDS[key].label }}</p>
              <p class="text-xl font-bold font-heading text-highlighted">{{ props[key] }}</p>
            </div>
          </div>
        </div>

        <div class="w-full animate-fade-in-up animate-delay-2 flex flex-row gap-2">
          <UButton
            label="Go Home"
            icon="i-lucide-home"
            color="neutral"
            variant="subtle"
            size="md"
            block
            @click="emit('goHome')"
          />
          <UButton
            label="Play Again"
            icon="game-icons:fire"
            color="primary"
            variant="solid"
            size="lg"
            block
            :loading="loading"
            :disabled="loading"
            @click="emit('playAgain')"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>
