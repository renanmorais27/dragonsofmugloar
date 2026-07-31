import { describe, it, expect } from 'vitest'

import { mount } from '@vue/test-utils'
import ResourceChip from '@/components/ui/ResourceChip.vue'

describe('ResourceChip', () => {
  it('prefixes positive values with a plus sign', () => {
    const wrapper = mount(ResourceChip, { props: { value: 5 } })
    expect(wrapper.text()).toContain('+5')
  })

  it('shows negative values without a double sign', () => {
    const wrapper = mount(ResourceChip, { props: { value: -3 } })
    expect(wrapper.text()).toContain('-3')
  })

  it('applies the error tone for error and the success tone otherwise', () => {
    const error = mount(ResourceChip, { props: { value: -50, tone: 'error' } })
    expect(error.classes()).toContain('text-error')

    const success = mount(ResourceChip, { props: { value: 50 } })
    expect(success.classes()).toContain('text-success')
  })

  it('renders the sparkle icon only for a suggested value with a valid oracle', () => {
    const suggested = mount(ResourceChip, {
      props: { value: 5, suggested: true, oracle: 'greedy' },
    })
    expect(suggested.findAll('.ui-icon-stub')).toHaveLength(2)

    const suggestedWithoutOracle = mount(ResourceChip, {
      props: { value: 5, suggested: true },
    })
    expect(suggestedWithoutOracle.findAll('.ui-icon-stub')).toHaveLength(1)

    const withOracleWithoutSuggestion = mount(ResourceChip, {
      props: { value: 5, oracle: 'greedy' },
    })
    expect(withOracleWithoutSuggestion.findAll('.ui-icon-stub')).toHaveLength(1)

    const invalidOracle = mount(ResourceChip, {
      props: { value: 5, suggested: true, oracle: 'not-an-oracle' },
    })
    expect(invalidOracle.findAll('.ui-icon-stub')).toHaveLength(1)
  })
})
