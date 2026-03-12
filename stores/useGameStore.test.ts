import { setActivePinia, createPinia } from 'pinia'
import { beforeEach, describe, it, expect, vi } from 'vitest'
import { useGameStore } from './useGameStore'

// Mock $fetch
globalThis.$fetch = vi.fn() as any

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value.toString() },
    clear: () => { store = {} },
    removeItem: (key: string) => { delete store[key] }
  }
})()
Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock })

describe('useGameStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('should initialize with default values', () => {
    const store = useGameStore()
    expect(store.status).toBe('idle')
    expect(store.timer).toBe(0)
    expect(store.revealedCount).toBe(0)
    expect(store.flagCount).toBe(0)
    expect(store.firstClickMade).toBe(false)
    expect(store.config).toEqual({ rows: 9, cols: 9, mines: 10 })
  })

  it('should create an empty grid on initGame', async () => {
    const store = useGameStore()
    await store.initGame()
    expect(store.grid.length).toBe(9)
    expect(store.grid[0].length).toBe(9)
    expect(store.grid[0][0].isMine).toBe(false)
    expect(store.grid[0][0].isRevealed).toBe(false)
  })

  it('should toggle flag correctly', async () => {
    const store = useGameStore()
    await store.initGame()
    
    store.toggleFlag(0, 0)
    expect(store.grid[0][0].isFlagged).toBe(true)
    expect(store.flagCount).toBe(1)
    
    store.toggleFlag(0, 0)
    expect(store.grid[0][0].isFlagged).toBe(false)
    expect(store.flagCount).toBe(0)
  })

  it('should calculate remaining mines correctly', async () => {
    const store = useGameStore()
    store.config.mines = 10
    store.flagCount = 3
    expect(store.remainingMines).toBe(7)
  })

  it('should update config and reset game', async () => {
    const store = useGameStore()
    store.updateConfig({ rows: 10, cols: 10, mines: 15 })
    
    expect(store.config.rows).toBe(10)
    expect(store.config.cols).toBe(10)
    expect(store.config.mines).toBe(15)
    expect(store.status).toBe('idle')
    expect(localStorage.getItem('saolei-game-config')).toContain('"rows":10')
  })

  it('should handle game over (lost)', async () => {
    const store = useGameStore()
    await store.initGame()
    
    // Manually set a mine
    store.grid[0][0].isMine = true
    
    // First click logic usually handles generation, but we can call doReveal directly for testing
    store.status = 'playing'
    store.doReveal(0, 0)
    
    expect(store.status).toBe('lost')
    expect(store.grid[0][0].isRevealed).toBe(true)
  })

  it('should handle game over (won)', async () => {
    const store = useGameStore()
    store.config = { rows: 2, cols: 2, mines: 1 }
    await store.initGame()
    
    // Grid:
    // [0,0] [0,1]
    // [1,0] [1,1]
    // Let [1,1] be the mine
    store.grid[0][0].isMine = false
    store.grid[0][1].isMine = false
    store.grid[1][0].isMine = false
    store.grid[1][1].isMine = true
    
    store.status = 'playing'
    store.revealedCount = 0
    
    store.doReveal(0, 0)
    store.doReveal(0, 1)
    store.doReveal(1, 0)
    
    expect(store.status).toBe('won')
  })

  it('should format time correctly', () => {
    const store = useGameStore()
    store.timer = 65 // 1:05
    expect(store.formattedTime).toBe('01:05')
    
    store.timer = 3600 // 60:00
    expect(store.formattedTime).toBe('60:00')
  })
})
