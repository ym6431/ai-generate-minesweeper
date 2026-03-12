import { describe, it, expect } from 'vitest'
import { generateMinefield } from './minefield'

describe('generateMinefield', () => {
  it('should generate a grid of correct size', () => {
    const rows = 10
    const cols = 12
    const mines = 10
    const grid = generateMinefield(rows, cols, mines)
    
    expect(grid.length).toBe(rows)
    expect(grid[0].length).toBe(cols)
  })

  it('should place the correct number of mines', () => {
    const rows = 5
    const cols = 5
    const mines = 5
    const grid = generateMinefield(rows, cols, mines)
    
    let actualMines = 0
    for (const row of grid) {
      for (const cell of row) {
        if (cell.isMine) actualMines++
      }
    }
    
    expect(actualMines).toBe(mines)
  })

  it('should ensure first click position is safe', () => {
    const rows = 5
    const cols = 5
    const mines = 20 // Almost full
    const safeRow = 2
    const safeCol = 2
    
    // With 5x5 and 3x3 safe area around (2,2), there are 9 safe spots.
    // 25 - 9 = 16 spots for mines.
    // If we ask for 20 mines, it should cap at 16.
    
    const grid = generateMinefield(rows, cols, mines, safeRow, safeCol)
    
    // Check 3x3 area around (2,2)
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = safeRow + dr
        const nc = safeCol + dc
        expect(grid[nr][nc].isMine).toBe(false)
      }
    }
  })

  it('should calculate adjacent mines correctly', () => {
    // We can't easily predict random, but we can check consistency
    const grid = generateMinefield(10, 10, 20)
    
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        if (!grid[r][c].isMine) {
          let count = 0
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              if (dr === 0 && dc === 0) continue
              const nr = r + dr
              const nc = c + dc
              if (nr >= 0 && nr < 10 && nc >= 0 && nc < 10 && grid[nr][nc].isMine) {
                count++
              }
            }
          }
          expect(grid[r][c].adjacentMines).toBe(count)
        }
      }
    }
  })
})
