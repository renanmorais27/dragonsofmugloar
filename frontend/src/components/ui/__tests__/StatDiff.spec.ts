import { describe, it, expect } from 'vitest'

import { mount } from '@vue/test-utils'
import StatDiff from '@/components/ui/StatDiff.vue'
import type { StatDelta } from '@/types/stats'

const deltas: StatDelta[] = [
  { key: 'gold', icon: 'game-icons:two-coins', color: 'text-warning', delta: 5 },
  { key: 'turn', icon: 'i-lucide-clock', color: 'text-info', delta: -1 },
]

describe('StatDiff', () => {
  it('formats positive and negative deltas with their signs', () => {
    const wrapper = mount(StatDiff, { props: { deltas } })
    const text = wrapper.text()
    expect(text).toContain('+5')
    expect(text).toContain('-1')
  })

  it('separates multiple deltas with a dot', () => {
    const wrapper = mount(StatDiff, { props: { deltas } })
    expect(wrapper.text()).toContain('·')
  })

  it('renders a single delta without a separator', () => {
    const wrapper = mount(StatDiff, { props: { deltas: deltas.slice(0, 1) } })
    const text = wrapper.text()
    expect(text).toContain('+5')
    expect(text).not.toContain('·')
  })

  it('formats reputation deltas with two decimals', () => {
    const wrapper = mount(StatDiff, {
      props: {
        deltas: [
          { key: 'people', icon: 'i-lucide-users', color: 'text-muted', delta: 1.6999999999999997 },
          {
            key: 'state',
            icon: 'i-lucide-landmark',
            color: 'text-muted',
            delta: -0.6000000000000001,
          },
        ],
      },
    })
    const text = wrapper.text()
    expect(text).toContain('+1.70')
    expect(text).toContain('-0.60')
  })

  it('leaves player deltas as integers', () => {
    const wrapper = mount(StatDiff, {
      props: {
        deltas: [{ key: 'gold', icon: 'game-icons:two-coins', color: 'text-warning', delta: 50 }],
      },
    })
    expect(wrapper.text()).toContain('+50')
    expect(wrapper.text()).not.toContain('.')
  })
})
