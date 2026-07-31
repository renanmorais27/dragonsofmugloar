<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Task, Suggestion } from '@/types/game'
import { PLAYER_FIELDS, ORACLE_FIELDS } from '@/constants/fields'
import GamePanel from '@/components/ui/GamePanel.vue'
import CursorTooltip from '@/components/ui/CursorTooltip.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import TaskItem from '@/components/game/TaskItem.vue'

const props = defineProps<{
  tasks: Task[]
  isLoading: boolean
  suggestion: Suggestion | null
  oracle: string | null
}>()

const emit = defineEmits<{
  solve: [id: string]
}>()

const hoveredTask = ref<Task | null>(null)

function isSuggested(taskId: string): boolean {
  return props.suggestion?.action === 'solve' && props.suggestion?.taskId === taskId
}

const hoveredLore = computed(() => {
  if (!hoveredTask.value || !isSuggested(hoveredTask.value.id) || !props.oracle) return null
  const oracle = props.oracle as keyof typeof ORACLE_FIELDS
  return ORACLE_FIELDS[oracle]?.taskLore ?? null
})

function onBeforeLeave(el: Element) {
  const htmlEl = el as HTMLElement
  htmlEl.style.top = `${htmlEl.offsetTop}px`
  htmlEl.style.left = '0'
  htmlEl.style.width = '100%'
}
</script>

<template>
  <GamePanel icon="game-icons:tied-scroll" title="Available Tasks">
    <EmptyState v-if="tasks.length === 0" message="No tasks available." />
    <CursorTooltip v-else :open="hoveredTask !== null">
      <TransitionGroup
        name="task-list"
        tag="div"
        class="flex flex-col relative"
        @before-leave="onBeforeLeave"
        @pointerleave="hoveredTask = null"
      >
        <TaskItem
          v-for="(task, i) in tasks"
          :key="task.id"
          :task="task"
          :is-loading="isLoading"
          :suggested="isSuggested(task.id)"
          :oracle="oracle"
          :style="{ '--delay': `${i * 0.05}s` }"
          @pointermove="hoveredTask = task"
          @solve="emit('solve', task.id)"
        />
      </TransitionGroup>
      <template #content>
        <template v-if="hoveredTask">
          <div v-if="hoveredLore" class="italic text-xs mb-1 text-primary">
            {{ hoveredLore }}
          </div>
          You will try to solve this
          <strong>{{ hoveredTask.difficulty }}</strong>
          task, potentially earning
          <span class="font-bold" :class="PLAYER_FIELDS.gold.color">{{ hoveredTask.reward }}</span>
          <UIcon
            :name="PLAYER_FIELDS.gold.icon"
            class="size-3 inline-block align-middle"
            :class="PLAYER_FIELDS.gold.color"
          />
          and
          <span class="font-bold" :class="PLAYER_FIELDS.turn.color">1</span>
          <UIcon
            :name="PLAYER_FIELDS.turn.icon"
            class="size-3 inline-block align-middle"
            :class="PLAYER_FIELDS.turn.color"
          />
          shall pass.
        </template>
      </template>
    </CursorTooltip>
  </GamePanel>
</template>

<style>
.task-list-move,
.task-list-enter-active,
.task-list-leave-active {
  transition: all 0.4s ease;
}

.task-list-enter-active {
  transition-delay: var(--delay, 0s);
}

.task-list-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.task-list-leave-active {
  position: absolute;
  inset-inline: 0;
}

.task-list-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>
