<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { getSavedGameId } from '@/services/storage'
import DragonLogo from '@/components/ui/DragonLogo.vue'
import OraclePicker from '@/components/game/OraclePicker.vue'
import HowToPlayList from '@/components/game/HowToPlayList.vue'

const router = useRouter()

const hasSavedGame = ref(!!getSavedGameId())
const selectedOracle = ref<string | null>(null)

function startNewGame() {
  const query = selectedOracle.value ? `fresh=true&oracle=${selectedOracle.value}` : 'fresh=true'
  router.push(`/game?${query}`)
}

function resumeGame() {
  router.push('/game')
}
</script>

<template>
  <div class="h-dvh flex flex-col overflow-hidden">
    <div class="flex-1 flex overflow-y-auto p-4">
      <div class="m-auto w-full max-w-2xl flex flex-col items-center gap-6 py-8">
        <div class="flex flex-col items-center gap-3 animate-fade-in-up">
          <DragonLogo />
          <h1 class="text-3xl font-heading font-bold text-highlighted text-center leading-tight">
            Dragons of Mugloar
          </h1>
          <p class="text-sm font-body italic text-highlighted/60 text-center">
            A Dragon Trainer's Chronicle
          </p>
        </div>

        <div class="w-full paper-panel p-6 animate-fade-in-up animate-delay-1">
          <p class="text-sm font-body text-highlighted leading-relaxed text-center">
            The Kingdom of Mugloar has changed in just a few short years. Since the state put a
            skilled dragon trainer on the payroll to fend off knights hungry for royal hands in
            marriage, the scaly beasts became commonplace — and freelance trainers everywhere found
            a dragon-shaped hole in their hearts, until wooden buildings and heartburn taught them
            to make the dragon strictly a matter of the brain, not the heart. Now notes of wildly
            varying literacy arrive — from "chkn stoln, pls bak" to grand claims over ancestral
            lands — each promising rewards and then some. Heed them or not: you are a proud owner
            and trainer of a dragon.
          </p>
        </div>

        <HowToPlayList />

        <div class="w-full paper-panel p-4 animate-fade-in-up animate-delay-3">
          <OraclePicker v-model:selected="selectedOracle" :resume-available="hasSavedGame" />
        </div>

        <div
          class="flex flex-wrap items-center justify-center gap-3 animate-fade-in-up animate-delay-4"
        >
          <UTooltip text="Magically change the time of the day." :delay-duration="0">
            <UColorModeButton />
          </UTooltip>
          <UButton
            label="Start New Game"
            icon="game-icons:fire"
            size="lg"
            color="primary"
            variant="solid"
            @click="startNewGame"
          />
          <UButton
            v-if="hasSavedGame"
            label="Resume Game"
            icon="i-lucide-play"
            size="lg"
            color="secondary"
            variant="soft"
            @click="resumeGame"
          />
        </div>
      </div>
    </div>
  </div>
</template>
