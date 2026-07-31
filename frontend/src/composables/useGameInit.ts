import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from '@nuxt/ui/composables/useToast'
import { useGameStore } from '@/stores/game'

export function useGameInit() {
  const route = useRoute()
  const router = useRouter()
  const game = useGameStore()
  const toast = useToast()

  const initialLoading = ref(true)
  const loadingMessage = ref('')

  const loadingActionText = computed(() => {
    if (game.investigating) return 'Contacting interested parties...'
    if (game.buyingProvision) return 'Dealing with the merchant...'
    if (game.solvingTask) return 'Breathing fire!'
    return 'Loading...'
  })

  onMounted(async () => {
    const startTime = Date.now()
    let willRedirect = false
    let errorMessage = ''

    if (route.query.fresh === 'true') {
      loadingMessage.value = 'A new tale begins...'
      const oracleParam = typeof route.query.oracle === 'string' ? route.query.oracle : undefined
      const ok = await game.startGame(oracleParam)
      if (!ok) {
        willRedirect = true
        errorMessage = 'Failed to start a new game'
      } else {
        router.replace('/game')
      }
    } else {
      loadingMessage.value = 'Continuing your chronicle...'
      const result = await game.resumeGame()
      if (result !== 'ok') {
        willRedirect = true
        if (result === 'expired') {
          errorMessage = 'Your previous game has expired'
        } else if (result === 'not_found') {
          errorMessage = 'Your previous game was not found'
        } else if (result === 'error') {
          errorMessage = 'Failed to load your saved game'
        }
      }
    }

    const elapsed = Date.now() - startTime
    const minDuration = willRedirect ? 600 : 1200
    if (elapsed < minDuration) {
      await new Promise((r) => setTimeout(r, minDuration - elapsed))
    }
    initialLoading.value = false

    if (willRedirect) {
      if (errorMessage) {
        toast.add({ title: errorMessage, color: 'error', icon: 'i-lucide-circle-alert' })
      }
      router.replace('/')
    }
  })

  return { initialLoading, loadingMessage, loadingActionText }
}
