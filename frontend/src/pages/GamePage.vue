<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'
import { useGameInit } from '@/composables/useGameInit'
import { useGameToasts } from '@/composables/useGameToasts'
import GameTopBar from '@/components/game/GameTopBar.vue'
import ShopPanel from '@/components/game/ShopPanel.vue'
import TasksPanel from '@/components/game/TasksPanel.vue'
import GameOverModal from '@/components/game/GameOverModal.vue'
import ExpiredModal from '@/components/game/ExpiredModal.vue'
import GameLoadingScreen from '@/components/game/GameLoadingScreen.vue'
import ActionOverlay from '@/components/game/ActionOverlay.vue'

const router = useRouter()
const game = useGameStore()
const gameOverModal = ref(false)
const expiredModal = ref(false)

const { initialLoading, loadingMessage, loadingActionText } = useGameInit()
const { toastNotEnoughGold, toastSolveResult, toastBuyResult, toastInvestigate, toastError } =
  useGameToasts()

const expiredHeader = 'Your dragon has vanished'

const expiredSubtitle = computed(() => {
  if (game.gameLoadError === 'expired') {
    return 'The mists of time have swallowed your dragon. The realm remembers the tales, but the chronicle has faded into legend.'
  }
  return 'Your dragon vanished without a trace. No scroll, no song, no echo remains of your journey.'
})

async function handleNewGame() {
  game.clearGameLoadError()
  gameOverModal.value = false
  expiredModal.value = false
  loadingMessage.value = 'A new tale begins...'
  const ok = await game.startGame()
  if (!ok) {
    toastError('Failed to start a new game')
    router.replace('/')
  }
}

function handleGoHome() {
  game.clearGameLoadError()
  gameOverModal.value = false
  expiredModal.value = false
  router.push('/')
}

async function handleSolveTask(taskId: string) {
  const result = await game.solveTask(taskId)
  if (result) {
    toastSolveResult(result)
  }
  if (game.isGameOver) {
    gameOverModal.value = true
  }
}

async function handleBuyProvision(provisionId: string) {
  const provision = game.provisions.find((p) => p.id === provisionId)
  if (!provision) return

  if (game.player.gold < provision.cost) {
    toastNotEnoughGold(game.player.gold, provision.cost)
    return
  }
  const result = await game.buyProvision(provisionId)
  if (result) {
    toastBuyResult(result)
  }
}

async function handleInvestigate() {
  const deltas = await game.investigate()
  if (deltas) {
    toastInvestigate(deltas)
  }
}

watch(
  () => game.isGameOver,
  (val: boolean) => {
    if (val) {
      expiredModal.value = false
      gameOverModal.value = true
    }
  },
)

watch(
  () => game.gameLoadError,
  (val) => {
    if (val) {
      gameOverModal.value = false
      expiredModal.value = true
    }
  },
)
</script>

<template>
  <div class="h-dvh flex flex-col overflow-hidden">
    <template v-if="game.startingGame || initialLoading">
      <GameLoadingScreen :message="loadingMessage" />
    </template>

    <template v-else>
      <ActionOverlay
        v-if="game.isLoading && !gameOverModal && !expiredModal"
        :message="loadingActionText"
      />
      <div class="container mx-auto max-w-7xl flex flex-col min-h-0 flex-1 gap-2 p-2">
        <GameTopBar
          :player="game.player"
          :reputation="game.reputation"
          :investigating="game.investigating"
          @go-home="handleGoHome"
          @investigate="handleInvestigate"
        />

        <main class="flex-1 min-h-0 flex flex-col lg:flex-row gap-4">
          <div
            class="w-full max-h-[45%] lg:max-h-none lg:w-96 lg:shrink-0 flex flex-col min-h-0 animate-fade-in-up animate-delay-1"
          >
            <ShopPanel
              :provisions="game.provisions"
              :gold="game.player.gold"
              :is-loading="game.isLoading"
              :suggestion="game.suggestion"
              :oracle="game.oracle"
              @buy="handleBuyProvision"
            />
          </div>

          <div class="flex-1 min-w-0 flex flex-col min-h-0 animate-fade-in-up animate-delay-2">
            <TasksPanel
              :tasks="game.tasks"
              :is-loading="game.isLoading"
              :suggestion="game.suggestion"
              :oracle="game.oracle"
              @solve="handleSolveTask"
            />
          </div>
        </main>
      </div>
    </template>

    <GameOverModal
      v-model:open="gameOverModal"
      :score="game.player.score"
      :turn="game.player.turn"
      :level="game.player.level"
      :loading="game.startingGame"
      @play-again="handleNewGame"
      @go-home="handleGoHome"
    />

    <ExpiredModal
      v-model:open="expiredModal"
      :header="expiredHeader"
      :subtitle="expiredSubtitle"
      :loading="game.startingGame"
      @play-again="handleNewGame"
      @go-home="handleGoHome"
    />
  </div>
</template>
