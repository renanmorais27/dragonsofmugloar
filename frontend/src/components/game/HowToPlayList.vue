<script setup lang="ts">
const steps: { icon: string; color: string; title: string; body: string }[] = [
  {
    icon: 'mingcute:sparkles-3-line',
    color: 'text-secondary',
    title: 'Pick your aspect',
    body: 'and the chosen dragon oracle will guide your chronicle.',
  },
  {
    icon: 'game-icons:tied-scroll',
    color: 'text-primary',
    title: 'Accept quests',
    body: "from the realm's inhabitants to earn gold, experience, and reputation.",
  },
  {
    icon: 'game-icons:pay-money',
    color: 'text-warning',
    title: 'Stock up',
    body: 'on provisions from wandering merchants to keep your dragon battle-ready.',
  },
  {
    icon: 'game-icons:magnifying-glass',
    color: 'text-neutral',
    title: 'Mind your standing',
    body: 'with the People, State, and Underworld — every choice is watched.',
  },
  {
    icon: 'game-icons:laurel-crown',
    color: 'text-success',
    title: 'Climb the ranks',
    body: 'and etch your name into the chronicles of Mugloar before your dragon falls.',
  },
]
</script>

<template>
  <div class="w-full paper-panel p-6 animate-fade-in-up animate-delay-2">
    <h2 class="text-base font-heading font-bold text-highlighted mb-4 flex items-center gap-2">
      <UIcon name="game-icons:crossed-swords" class="size-4 text-primary" />
      How to Play
    </h2>
    <ul class="space-y-3">
      <li
        v-for="step in steps"
        :key="step.title"
        class="flex items-start gap-3 text-sm font-body text-highlighted"
      >
        <UIcon :name="step.icon" class="size-4 shrink-0 mt-0.5" :class="step.color" />
        <span
          ><strong class="font-bold">{{ step.title }}</strong> {{ step.body }}</span
        >
      </li>
    </ul>
  </div>
</template>
