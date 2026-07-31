<script setup lang="ts">
import type { Task } from '@/types/game'
import { TASK_FIELDS } from '@/constants/fields'
import ResourceChip from '@/components/ui/ResourceChip.vue'

const props = defineProps<{
  task: Task
  isLoading: boolean
  suggested: boolean
  oracle: string | null
}>()

const emit = defineEmits<{
  solve: [id: string]
}>()
</script>

<template>
  <button
    :disabled="props.isLoading"
    class="flex items-center gap-3 paper-list-item py-2.5"
    @click="emit('solve', task.id)"
  >
    <div class="flex-1 min-w-0">
      <p class="text-[15px] text-highlighted leading-snug lg:truncate">{{ task.description }}</p>
      <div class="flex items-center gap-6 mt-1.5">
        <span class="flex items-center gap-1.5 text-sm text-muted font-body lg:w-40">
          <UIcon
            :name="TASK_FIELDS.expiresIn.icon"
            class="size-4"
            :class="TASK_FIELDS.difficulty.color"
          />
          {{ task.expiresIn }} {{ task.expiresIn === 1 ? 'turn' : 'turns' }}
        </span>
        <span class="flex items-center gap-1.5 text-sm text-muted font-body">
          <UIcon
            :name="TASK_FIELDS.difficulty.icon"
            class="size-4 shrink-0"
            :class="TASK_FIELDS.difficulty.color"
          />
          <span>{{ task.difficulty }}</span>
        </span>
      </div>
    </div>
    <ResourceChip :value="task.reward" tone="success" :suggested="suggested" :oracle="oracle" />
  </button>
</template>
