<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Provision, Suggestion } from '@/types/game'
import { PLAYER_FIELDS, ORACLE_FIELDS } from '@/constants/fields'
import GamePanel from '@/components/ui/GamePanel.vue'
import CursorTooltip from '@/components/ui/CursorTooltip.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ShopItem from '@/components/game/ShopItem.vue'

const props = defineProps<{
  provisions: Provision[]
  gold: number
  isLoading: boolean
  suggestion: Suggestion | null
  oracle: string | null
}>()

const emit = defineEmits<{
  buy: [id: string]
}>()

const hoveredItem = ref<Provision | null>(null)

function isSuggested(itemId: string): boolean {
  return props.suggestion?.action === 'buy' && props.suggestion?.provisionId === itemId
}

const hoveredLore = computed(() => {
  if (!hoveredItem.value || !isSuggested(hoveredItem.value.id) || !props.oracle) return null
  const oracle = props.oracle as keyof typeof ORACLE_FIELDS
  return ORACLE_FIELDS[oracle]?.shopLore ?? null
})
</script>

<template>
  <GamePanel icon="game-icons:pay-money" title="Shop">
    <EmptyState v-if="provisions.length === 0" message="No provisions available" />
    <CursorTooltip v-else :open="hoveredItem !== null">
      <div class="flex flex-col" @pointerleave="hoveredItem = null">
        <ShopItem
          v-for="item in provisions"
          :key="item.id"
          :provision="item"
          :gold="gold"
          :is-loading="isLoading"
          :suggested="isSuggested(item.id)"
          :oracle="oracle"
          @buy="emit('buy', item.id)"
          @pointermove="hoveredItem = item"
        />
      </div>
      <template #content>
        <template v-if="hoveredItem">
          <div v-if="hoveredLore" class="italic text-xs mb-1 text-primary">
            {{ hoveredLore }}
          </div>
          <template v-if="gold < hoveredItem.cost">
            <div class="text-muted">
              You don't have enough
              <UIcon :name="PLAYER_FIELDS.gold.icon" class="size-3 inline-block align-middle" />
            </div>
          </template>
          <template v-else>
            You will spend
            <span class="font-bold" :class="PLAYER_FIELDS.gold.color">{{ hoveredItem.cost }}</span>
            <UIcon
              :name="PLAYER_FIELDS.gold.icon"
              class="size-3 text-warning inline-block align-middle"
            />
            to buy this item from the shop and
            <span class="font-bold" :class="PLAYER_FIELDS.turn.color">1</span>
            <UIcon
              :name="PLAYER_FIELDS.turn.icon"
              class="size-3 text-info inline-block align-middle"
            />
            shall pass.
          </template>
        </template>
      </template>
    </CursorTooltip>
  </GamePanel>
</template>
