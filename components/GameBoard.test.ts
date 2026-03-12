import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import GameBoard from './GameBoard.vue'
import { createTestingPinia } from '@pinia/testing'
import { useGameStore } from '~/stores/useGameStore'

describe('GameBoard.vue', () => {
  let pinia: any
  let store: any

  beforeEach(() => {
    pinia = createTestingPinia({
      createSpy: vi.fn,
      initialState: {
        game: {
          config: { rows: 9, cols: 9, mines: 10 },
          grid: Array(9).fill(0).map((_, r) => 
            Array(9).fill(0).map((_, c) => ({
              row: r, col: c, isMine: false, isRevealed: false, isFlagged: false, adjacentMines: 0
            }))
          )
        }
      }
    })
    store = useGameStore()
  })

  it('renders the correct number of cells', () => {
    const wrapper = mount(GameBoard, {
      global: { 
        plugins: [pinia],
        stubs: {
          Cell: {
            template: '<div class="stub-cell"></div>'
          }
        }
      }
    })

    const cells = wrapper.findAll('.stub-cell')
    expect(cells.length).toBe(81) // 9x9
  })

  it('applies correct grid column style', () => {
    const wrapper = mount(GameBoard, {
      global: { 
        plugins: [pinia],
        stubs: { Cell: true }
      }
    })

    const grid = wrapper.find('.mine-grid')
    expect(grid.attributes('style')).toContain('grid-template-columns: repeat(9, auto)')
  })

  it('updates when grid size changes', async () => {
    const wrapper = mount(GameBoard, {
      global: { 
        plugins: [pinia],
        stubs: { Cell: { template: '<div class="stub-cell"></div>' } }
      }
    })

    store.config.cols = 5
    store.config.rows = 5
    store.grid = Array(5).fill(0).map((_, r) => 
      Array(5).fill(0).map((_, c) => ({
        row: r, col: c, isMine: false, isRevealed: false, isFlagged: false, adjacentMines: 0
      }))
    )
    
    await wrapper.vm.$nextTick()
    
    expect(wrapper.findAll('.stub-cell').length).toBe(25)
    expect(wrapper.find('.mine-grid').attributes('style')).toContain('grid-template-columns: repeat(5, auto)')
  })
})
