import { vi } from 'vitest'

vi.mock('@nuxt/ui/runtime/components/Tooltip.vue', async () => {
  const { defineComponent, h } = await import('vue')
  return {
    default: defineComponent({
      name: 'UTooltip',
      setup(_props, { slots }) {
        return () =>
          h('span', { class: 'ui-tooltip-stub' }, [
            ...(slots.default?.() ?? []),
            ...(slots.content?.() ?? []),
          ])
      },
    }),
  }
})

vi.mock('@nuxt/ui/runtime/vue/components/Icon.vue', async () => {
  const { defineComponent, h } = await import('vue')
  return {
    default: defineComponent({
      name: 'UIcon',
      render: () => h('i', { class: 'ui-icon-stub' }),
    }),
  }
})
