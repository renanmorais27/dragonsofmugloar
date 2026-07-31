<script setup lang="ts">
import { ORACLE_FIELDS } from '@/constants/fields'

const selectedOracle = defineModel<string | null>('selected', { default: null })

defineProps<{
  resumeAvailable?: boolean
}>()
</script>

<template>
  <div class="flex flex-col sm:flex-row sm:items-center gap-3">
    <h2 class="text-sm font-heading font-bold text-highlighted shrink-0 flex items-center gap-1.5">
      <UIcon name="mingcute:sparkles-3-line" class="size-4 text-primary" />
      Oracle
    </h2>
    <UTooltip
      :text="
        resumeAvailable
          ? 'Only applies to a new game. Resuming keeps your previous oracle.'
          : undefined
      "
      :delay-duration="0"
    >
      <div class="flex flex-wrap gap-1.5">
        <button
          class="flex items-center gap-1.5 rounded paper-stamp px-2 py-1 text-xs font-body transition-all duration-150"
          :class="
            selectedOracle === null
              ? 'bg-default/15 ring-1 ring-default text-highlighted'
              : 'bg-default/5 hover:bg-default/10 text-muted hover:text-highlighted'
          "
          @click="selectedOracle = null"
        >
          <span class="font-bold font-heading">None</span>
        </button>
        <button
          v-for="(cfg, key) in ORACLE_FIELDS"
          :key="key"
          class="flex items-center gap-1.5 rounded paper-stamp px-2 py-1 text-xs font-body transition-all duration-150"
          :class="
            selectedOracle === key
              ? 'bg-primary/15 ring-1 ring-primary text-highlighted'
              : 'bg-default/5 hover:bg-default/10 text-muted hover:text-highlighted'
          "
          @click="selectedOracle = key"
        >
          <UIcon :name="cfg.icon" class="size-3.5 shrink-0" />
          <span class="font-bold font-heading">{{ cfg.label }}</span>
        </button>
      </div>
    </UTooltip>
  </div>
</template>
