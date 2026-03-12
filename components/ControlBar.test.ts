import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import ControlBar from './ControlBar.vue'
import { createTestingPinia } from '@pinia/testing'
import { useGameStore } from '~/stores/useGameStore'

describe('ControlBar.vue', () => {
  let pinia: any
  let store: any

  beforeEach(() => {
    pinia = createTestingPinia({
      createSpy: vi.fn,
      initialState: {
        game: {
          status: 'idle',
          config: { mines: 10 },
          flagCount: 0,
          timer: 0
        }
      }
    })
    store = useGameStore()
  })

  it('renders correctly in idle state', () => {
    const wrapper = mount(ControlBar, {
      global: { plugins: [pinia] }
    })

    expect(wrapper.find('.emoji').text()).toBe('😊')
    expect(wrapper.findAll('.lcd-display')[0].text()).toBe('010') // Remaining mines
    expect(wrapper.findAll('.lcd-display')[1].text()).toBe('00:00') // Timer
  })

  it('changes emoji based on game status', async () => {
    const wrapper = mount(ControlBar, {
      global: { plugins: [pinia] }
    })

    store.status = 'playing'
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.emoji').text()).toBe('🙂')

    store.status = 'won'
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.emoji').text()).toBe('😎')

    store.status = 'lost'
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.emoji').text()).toBe('😵')
  })

  it('calls restart when button is clicked', async () => {
    const wrapper = mount(ControlBar, {
      global: { plugins: [pinia] }
    })

    await wrapper.find('.restart-btn').trigger('click')
    expect(store.restart).toHaveBeenCalled()
  })

  it('updates mine count display correctly', async () => {
    const wrapper = mount(ControlBar, {
      global: { plugins: [pinia] }
    })

    store.flagCount = 3
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('.lcd-display')[0].text()).toBe('007')
  })
})
