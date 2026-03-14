import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import Cell from './Cell.vue'
import { createTestingPinia } from '@pinia/testing'
import { useGameStore } from '~/stores/useGameStore'
import { useDevice } from '~/composables/useDevice'

// Mock composables
vi.mock('~/composables/useDevice', () => ({
  useDevice: vi.fn(() => ({
    isTouchDevice: { value: false }
  }))
}))

describe('Cell.vue', () => {
  let pinia: any
  let store: any

  beforeEach(() => {
    pinia = createTestingPinia({
      createSpy: vi.fn,
    })
    store = useGameStore()
  })

  it('renders a revealed number cell correctly', () => {
    const wrapper = mount(Cell, {
      global: { plugins: [pinia] },
      props: {
        cell: {
          row: 0,
          col: 0,
          isMine: false,
          isRevealed: true,
          isFlagged: false,
          adjacentMines: 3
        }
      }
    })

    expect(wrapper.text()).toContain('3')
    expect(wrapper.classes()).toContain('revealed')
    
    const number = wrapper.find('.number')
    const style = number.attributes('style')
    // Check for either hex or rgb
    const isRed = style!.includes('#ef4444') || style!.includes('rgb(239, 68, 68)')
    expect(isRed).toBe(true)
  })

  it('renders a flag correctly', () => {
    const wrapper = mount(Cell, {
      global: { plugins: [pinia] },
      props: {
        cell: {
          row: 0,
          col: 0,
          isMine: false,
          isRevealed: false,
          isFlagged: true,
          adjacentMines: 0
        }
      }
    })

    expect(wrapper.find('.flag-icon').exists()).toBe(true)
    expect(wrapper.classes()).toContain('is-flagged')
  })

  it('renders a mine when revealed', () => {
    const wrapper = mount(Cell, {
      global: { plugins: [pinia] },
      props: {
        cell: {
          row: 0,
          col: 0,
          isMine: true,
          isRevealed: true,
          isFlagged: false,
          adjacentMines: 0
        }
      }
    })

    expect(wrapper.find('.mine-icon').exists()).toBe(true)
    expect(wrapper.classes()).toContain('is-mine')
  })

  it('calls revealCell on left click (desktop)', async () => {
    const wrapper = mount(Cell, {
      global: { plugins: [pinia] },
      props: {
        cell: {
          row: 5,
          col: 5,
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          adjacentMines: 0
        }
      }
    });

    (wrapper.vm as any).handleLeftClick()
    expect(store.revealCell).toHaveBeenCalledWith(5, 5)
  })

  it('calls toggleFlag on right click (desktop)', async () => {
    const wrapper = mount(Cell, {
      global: { plugins: [pinia] },
      props: {
        cell: {
          row: 2,
          col: 3,
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          adjacentMines: 0
        }
      }
    })

    await wrapper.trigger('contextmenu')
    expect(store.toggleFlag).toHaveBeenCalledWith(2, 3)
  })

  it('handles touch device interactions correctly', async () => {
    // Override mock for this test
    (useDevice as any).mockReturnValue({
      isTouchDevice: { value: true }
    })

    const wrapper = mount(Cell, {
      global: { plugins: [pinia] },
      props: {
        cell: {
          row: 1,
          col: 1,
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          adjacentMines: 0
        }
      }
    })

    // Single click toggles flag on touch
    await wrapper.trigger('click')
    expect(store.toggleFlag).toHaveBeenCalledWith(1, 1)

    // Double click reveals cell on touch
    await wrapper.trigger('dblclick')
    expect(store.revealCell).toHaveBeenCalledWith(1, 1)
  })
})
