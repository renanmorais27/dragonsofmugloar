<script setup lang="ts">
const props = defineProps<{
  header: string
  subtitle: string
  loading?: boolean
}>()

const emit = defineEmits<{
  playAgain: []
  goHome: []
}>()

const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <UModal v-model:open="open" :close="false" :dismissible="false">
    <template #body>
      <div class="flex flex-col items-center gap-6 py-6">
        <div class="flex flex-col items-center gap-3 animate-fade-in-up">
          <UIcon name="game-icons:cracked-shield" class="size-10 text-highlighted" />
          <span class="text-lg font-heading font-bold text-highlighted">{{ props.header }}</span>
        </div>

        <div class="space-y-6 text-center animate-fade-in-up animate-delay-1">
          <p class="font-body italic text-muted">
            {{ props.subtitle }}
          </p>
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
