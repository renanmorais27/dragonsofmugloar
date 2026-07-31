import { describe, it, expect } from 'vitest'

import { mount } from '@vue/test-utils'
import ReputationStats from '@/components/game/ReputationStats.vue'
import { REPUTATION_FIELDS, REPUTATION_DESCRIPTIONS } from '@/constants/fields'
import type { Reputation } from '@/types/game'

const reputation: Reputation = { people: 5.5, state: -2.25, underworld: 0.75 }

describe('ReputationStats', () => {
  it('renders a status block per reputation field', () => {
    const wrapper = mount(ReputationStats, { props: { reputation } })
    expect(wrapper.findAll('[role="status"]')).toHaveLength(Object.keys(REPUTATION_FIELDS).length)
  })

  it('shows the formatted values when reputation is known', () => {
    const wrapper = mount(ReputationStats, { props: { reputation } })
    const text = wrapper.text()
    expect(text).toContain('5.50')
    expect(text).toContain('-2.25')
    expect(text).toContain('0.75')
  })

  it('blurs and zeroes the values while reputation is unknown', () => {
    const wrapper = mount(ReputationStats, { props: { reputation: null } })
    expect(wrapper.findAll('.blur-sm.select-none')).toHaveLength(3)
    expect(wrapper.text()).toContain('0.00')
  })

  it('describes known reputation in the tooltip content', () => {
    const wrapper = mount(ReputationStats, { props: { reputation } })
    const text = wrapper.text()
    for (const key of Object.keys(REPUTATION_FIELDS) as (keyof typeof REPUTATION_FIELDS)[]) {
      const { prefix, emphasized, suffix } = REPUTATION_DESCRIPTIONS[key].known(reputation[key])
      expect(text).toContain(`${prefix}${emphasized}${suffix}`)
    }
  })

  it('describes unknown reputation in the tooltip content', () => {
    const wrapper = mount(ReputationStats, { props: { reputation: null } })
    const text = wrapper.text()
    for (const key of Object.keys(REPUTATION_FIELDS) as (keyof typeof REPUTATION_FIELDS)[]) {
      const { prefix, emphasized, suffix } = REPUTATION_DESCRIPTIONS[key].unknown
      expect(text).toContain(`${prefix}${emphasized}${suffix}`)
    }
  })
})
