import { h } from 'vue'
import { useToast } from '@nuxt/ui/composables/useToast'
import StatDiff from '@/components/ui/StatDiff.vue'
import type { StatDelta } from '@/types/stats'
import type { BuyProvisionResult, SolveTaskResult } from '@/stores/game'

export function useGameToasts() {
  const toast = useToast()

  function renderDeltas(deltas: StatDelta[]) {
    return h(StatDiff, { deltas })
  }

  function toastNotEnoughGold(gold: number, cost: number) {
    toast.add({
      title: 'Not enough gold',
      description: `You need ${cost} gold but only have ${gold}.`,
      color: 'warning',
      icon: 'i-lucide-circle-alert',
    })
  }

  function toastSolveResult(result: SolveTaskResult) {
    toast.add({
      title: result.message,
      description: result.deltas.length > 0 ? renderDeltas(result.deltas) : undefined,
      color: result.success ? 'success' : 'error',
      icon: result.success ? 'i-lucide-check-circle' : 'i-lucide-x-circle',
    })
  }

  function toastBuyResult(result: BuyProvisionResult) {
    const descriptionParts: (string | ReturnType<typeof h>)[] = []
    if (!result.success) {
      descriptionParts.push('The merchant refused your offer')
    }
    if (result.deltas.length > 0) {
      descriptionParts.push(renderDeltas(result.deltas))
    }

    toast.add({
      title: result.success
        ? `Purchased ${result.provision?.name ?? 'provision'}`
        : 'Purchase failed',
      description:
        descriptionParts.length > 0
          ? h('div', { class: 'flex flex-col gap-1' }, descriptionParts)
          : undefined,
      color: result.success ? 'success' : 'error',
      icon: result.success ? 'game-icons:pay-money' : 'i-lucide-x-circle',
    })
  }

  function toastInvestigate(deltas: StatDelta[]) {
    toast.add({
      title: 'Intelligence gathered',
      description:
        deltas.length > 0
          ? h('div', { class: 'flex flex-col gap-1' }, [renderDeltas(deltas)])
          : 'Reputation updated',
      color: 'info',
      icon: 'i-lucide-search',
    })
  }

  function toastError(title: string) {
    toast.add({
      title,
      color: 'error',
      icon: 'i-lucide-circle-alert',
    })
  }

  return { toastNotEnoughGold, toastSolveResult, toastBuyResult, toastInvestigate, toastError }
}
