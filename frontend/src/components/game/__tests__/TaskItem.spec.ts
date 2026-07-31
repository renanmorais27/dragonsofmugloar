import { describe, it, expect } from 'vitest'

import { mount } from '@vue/test-utils'
import TaskItem from '@/components/game/TaskItem.vue'
import type { Task } from '@/types/game'

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 't1',
    description: 'Slay a dragon',
    reward: 42,
    expiresIn: 3,
    difficulty: 'Easy',
    difficultyOrder: 1,
    encrypted: null,
    ...overrides,
  }
}

describe('TaskItem', () => {
  it('renders the description, difficulty, and expires-in count', () => {
    const wrapper = mount(TaskItem, {
      props: { task: makeTask(), isLoading: false, suggested: false, oracle: null },
    })
    const text = wrapper.text()
    expect(text).toContain('Slay a dragon')
    expect(text).toContain('Easy')
    expect(text).toContain('3 turns')
  })

  it('uses the singular form for a single turn', () => {
    const wrapper = mount(TaskItem, {
      props: { task: makeTask({ expiresIn: 1 }), isLoading: false, suggested: false, oracle: null },
    })
    expect(wrapper.text()).toContain('1 turn')
  })

  it('emits solve with the task id when clicked', async () => {
    const wrapper = mount(TaskItem, {
      props: { task: makeTask(), isLoading: false, suggested: false, oracle: null },
    })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('solve')).toEqual([['t1']])
  })

  it('is disabled while a solve request is in flight', () => {
    const wrapper = mount(TaskItem, {
      props: { task: makeTask(), isLoading: true, suggested: false, oracle: null },
    })
    expect(wrapper.find('button').attributes('disabled')).toBeDefined()
  })
})
