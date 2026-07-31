<script setup lang="ts">
import { computed } from 'vue'
import type { Provision } from '@/types/game'
import { provisionIcon } from '@/constants/ui'
import ResourceChip from '@/components/ui/ResourceChip.vue'

const props = defineProps<{
  provision: Provision
  gold: number
  isLoading: boolean
  suggested: boolean
  oracle: string | null
}>()

const emit = defineEmits<{
  buy: [id: string]
}>()

const cannotAfford = computed(() => props.gold < props.provision.cost)
</script>

<template>
  <button
    :disabled="isLoading || cannotAfford"
    class="flex items-center gap-3 paper-list-item py-2"
    :class="{
      'opacity-40 cursor-not-allowed hover:bg-transparent': isLoading || cannotAfford,
    }"
    @click="emit('buy', provision.id)"
  >
    <div class="size-10 shrink-0 rounded paper-stamp flex items-center justify-center">
      <UIcon :name="provisionIcon(provision.id)" class="size-5 text-primary" />
    </div>
    <div class="flex-1 min-w-0 text-[15px] font-medium lg:truncate">
      {{ provision.name }}
    </div>
    <ResourceChip :value="-provision.cost" tone="error" :suggested="suggested" :oracle="oracle" />
  </button>
</template>
