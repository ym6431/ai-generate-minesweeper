export interface Cell {
  row: number
  col: number
  isMine: boolean
  isRevealed: boolean
  isFlagged: boolean
  adjacentMines: number
}

/**
 * 生成雷图数据
 * 
 * @param rows 行数
 * @param cols 列数  
 * @param mines 雷数
 * @param safeRow 首次点击的行（确保不是雷）
 * @param safeCol 首次点击的列（确保不是雷）
 * @returns 二维数组表示的雷图
 */
export function generateMinefield(
  rows: number, 
  cols: number, 
  mines: number,
  safeRow?: number,
  safeCol?: number
): Cell[][] {
  // 初始化空网格
  const grid: Cell[][] = []
  for (let r = 0; r < rows; r++) {
    grid[r] = []
    for (let c = 0; c < cols; c++) {
      grid[r][c] = {
        row: r,
        col: c,
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        adjacentMines: 0
      }
    }
  }

  // 计算需要放置的雷的数量（确保不超过可用格子数 - 1）
  const maxMines = rows * cols - 1
  const actualMines = Math.min(mines, maxMines)

  // 随机放置雷（排除首次点击的安全区域）
  let placedMines = 0
  const safePositions = new Set<string>()
  
  // 如果提供了首次点击位置，标记周围 3x3 区域为安全区
  if (safeRow !== undefined && safeCol !== undefined) {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = safeRow + dr
        const nc = safeCol + dc
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
          safePositions.add(`${nr},${nc}`)
        }
      }
    }
  }

  // 防止陷入死循环，如果安全区域太大导致无法放置足够的雷
  const availablePositions = rows * cols - safePositions.size
  const finalMinesToPlace = Math.min(actualMines, availablePositions)

  while (placedMines < finalMinesToPlace) {
    const r = Math.floor(Math.random() * rows)
    const c = Math.floor(Math.random() * cols)
    const key = `${r},${c}`

    // 如果不是雷且不在安全区，则放置雷
    if (!grid[r][c].isMine && !safePositions.has(key)) {
      grid[r][c].isMine = true
      placedMines++
    }
  }

  // 计算每个格子周围的地雷数量
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!grid[r][c].isMine) {
        let count = 0
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue
            const nr = r + dr
            const nc = c + dc
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc].isMine) {
              count++
            }
          }
        }
        grid[r][c].adjacentMines = count
      }
    }
  }

  return grid
}
