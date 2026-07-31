import { describe, it, expect } from 'vitest'

import { mount } from '@vue/test-utils'
import ShopItem from '@/components/game/ShopItem.vue'
import type { Provision } from '@/types/game'

const provision: Provision = { id: 'hpot', name: 'Healing Potion', cost: 50 }

describe('ShopItem', () => {
  it('is disabled and muted when the player cannot afford it', () => {
    const wrapper = mount(ShopItem, {
      props: { provision, gold: 10, isLoading: false, suggested: false, oracle: null },
    })
    const button = wrapper.find('button')
    expect(button.attributes('disabled')).toBeDefined()
    expect(button.classes()).toContain('opacity-40')
  })

  it('renders the provision name', () => {
    const wrapper = mount(ShopItem, {
      props: { provision, gold: 100, isLoading: false, suggested: false, oracle: null },
    })
    expect(wrapper.text()).toContain('Healing Potion')
  })

  it('is enabled and emits buy with the provision id when affordable', async () => {
    const wrapper = mount(ShopItem, {
      props: { provision, gold: 100, isLoading: false, suggested: false, oracle: null },
    })
    const button = wrapper.find('button')
    expect(button.attributes('disabled')).toBeUndefined()
    await button.trigger('click')
    expect(wrapper.emitted('buy')).toEqual([['hpot']])
  })

  it('is disabled while a purchase is in flight', () => {
    const wrapper = mount(ShopItem, {
      props: { provision, gold: 100, isLoading: true, suggested: false, oracle: null },
    })
    expect(wrapper.find('button').attributes('disabled')).toBeDefined()
  })
})
