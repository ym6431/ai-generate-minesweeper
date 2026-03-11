/**
 * Nitro API 端点 - 生成扫雷游戏雷图
 * 
 * 根据客户端请求的参数生成随机的雷区分布
 * 包含首次点击安全机制：确保第一次点击的位置不是雷
 */

interface MinefieldRequest {
  rows: number
  cols: number
  mines: number
  firstClickRow?: number
  firstClickCol?: number
}

interface Cell {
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
function generateMinefield(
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

  while (placedMines < actualMines) {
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

export default defineEventHandler(async (event) => {
  // 获取查询参数
  const query = getQuery(event) as MinefieldRequest

  // 参数验证
  const rows = Math.max(5, Math.min(30, parseInt(String(query.rows)) || 9))
  const cols = Math.max(5, Math.min(30, parseInt(String(query.cols)) || 9))
  const mines = Math.max(1, Math.min(rows * cols - 1, parseInt(String(query.mines)) || 10))

  // 首次点击安全机制参数
  const firstClickRow = query.firstClickRow !== undefined 
    ? parseInt(String(query.firstClickRow)) 
    : undefined
  const firstClickCol = query.firstClickCol !== undefined 
    ? parseInt(String(query.firstClickCol)) 
    : undefined

  // 生成雷图
  const minefield = generateMinefield(
    rows, 
    cols, 
    mines,
    firstClickRow,
    firstClickCol
  )

  // 返回雷图数据
  return {
    success: true,
    data: {
      rows,
      cols,
      mines,
      grid: minefield
    }
  }
})
