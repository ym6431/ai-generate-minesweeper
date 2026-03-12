import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import GameOverModal from './GameOverModal.vue'
import { createTestingPinia } from '@pinia/testing'
import { useGameStore } from '~/stores/useGameStore'

describe('GameOverModal.vue', () => {
  let pinia: any
  let store: any

  beforeEach(() => {
    pinia = createTestingPinia({
      createSpy: vi.fn,
      initialState: {
        game: {
          status: 'idle',
          config: { rows: 9, cols: 9, mines: 10 },
          timer: 120
        }
      }
    })
    store = useGameStore()
  })

  it('should not show modal when status is idle', () => {
    const wrapper = mount(GameOverModal, {
      global: { plugins: [pinia] }
    })
    expect(wrapper.find('.modal-overlay').exists()).toBe(false)
  })

  it('should show won modal when status is won', async () => {
    const wrapper = mount(GameOverModal, {
      global: { plugins: [pinia] }
    })

    store.status = 'won'
    await wrapper.vm.$nextTick()

    expect(wrapper.find('.modal-overlay').exists()).toBe(true)
    expect(wrapper.find('.modal-title').text()).toContain('恭喜获胜')
    expect(wrapper.find('.modal-content').classes()).toContain('won')
    expect(wrapper.text()).toContain('02:00') // 120 seconds
  })

  it('should show lost modal when status is lost', async () => {
    const wrapper = mount(GameOverModal, {
      global: { plugins: [pinia] }
    })

    store.status = 'lost'
    await wrapper.vm.$nextTick()

    expect(wrapper.find('.modal-overlay').exists()).toBe(true)
    expect(wrapper.find('.modal-title').text()).toContain('游戏结束')
    expect(wrapper.find('.modal-content').classes()).toContain('lost')
  })

  it('should call restart when button is clicked', async () => {
    const wrapper = mount(GameOverModal, {
      global: { plugins: [pinia] }
    })

    store.status = 'won'
    await wrapper.vm.$nextTick()

    await wrapper.find('.restart-button').trigger('click')
    expect(store.restart).toHaveBeenCalled()
  })

  it('should call restart when overlay is clicked', async () => {
    const wrapper = mount(GameOverModal, {
      global: { plugins: [pinia] }
    })

    store.status = 'won'
    await wrapper.vm.$nextTick()

    await wrapper.find('.modal-overlay').trigger('click')
    expect(store.restart).toHaveBeenCalled()
  })
})
