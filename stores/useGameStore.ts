/**
 * Pinia Store - 游戏状态管理
 * 
 * 管理扫雷游戏的全部状态，包括：
 * - 游戏配置（行数、列数、雷数）
 * - 游戏进度（格子状态、计时器）
 * - 游戏结果（胜利/失败）
 * - localStorage 持久化
 */

import { defineStore } from 'pinia'

// 格子类型定义
export interface Cell {
  row: number
  col: number
  isMine: boolean
  isRevealed: boolean
  isFlagged: boolean
  adjacentMines: number
}

// 游戏状态
export type GameStatus = 'idle' | 'playing' | 'won' | 'lost'

// 游戏配置接口
export interface GameConfig {
  rows: number
  cols: number
  mines: number
}

// localStorage 键名
const CONFIG_STORAGE_KEY = 'saolei-game-config'

/**
 * 获取保存的配置
 */
function getStoredConfig(): GameConfig {
  if (typeof window === 'undefined') {
    return { rows: 9, cols: 9, mines: 10 }
  }
  
  try {
    const stored = localStorage.getItem(CONFIG_STORAGE_KEY)
    if (stored) {
      const config = JSON.parse(stored) as GameConfig
      // 验证配置合理性
      if (config.rows >= 5 && config.cols >= 5 && config.mines >= 1) {
        return config
      }
    }
  } catch {
    // 忽略解析错误
  }
  
  return { rows: 9, cols: 9, mines: 10 }
}

/**
 * 保存配置到 localStorage
 */
function saveConfig(config: GameConfig): void {
  if (typeof window === 'undefined') return
  
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config))
  } catch {
    // 忽略存储错误
  }
}

export const useGameStore = defineStore('game', {
  // ============ State ============
  state: () => ({
    // 游戏配置
    config: getStoredConfig() as GameConfig,
    
    // 雷图数据
    grid: [] as Cell[][],
    
    // 游戏状态
    status: 'idle' as GameStatus,
    
    // 计时器（秒）
    timer: 0,
    
    // 计时器 interval ID
    timerInterval: null as ReturnType<typeof setInterval> | null,
    
    // 已翻开格子数
    revealedCount: 0,
    
    // 剩余旗帜数
    flagCount: 0,
    
    // 首次点击标记（确保首次点击后才生成雷图）
    firstClickMade: false
  }),

  // ============ Getters ============
  getters: {
    // 计算需要翻开的总格子数（非雷格子）
    totalNonMines(): number {
      return this.config.rows * this.config.cols - this.config.mines
    },
    
    // 检查是否胜利
    isWon(): boolean {
      return this.status === 'won'
    },
    
    // 检查是否失败
    isLost(): boolean {
      return this.status === 'lost'
    },
    
    // 获取剩余雷数
    remainingMines(): number {
      return this.config.mines - this.flagCount
    },
    
    // 格式化计时器显示
    formattedTime(): string {
      const minutes = Math.floor(this.timer / 60)
      const seconds = this.timer % 60
      return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    }
  },

  // ============ Actions ============
  actions: {
    /**
     * 初始化新游戏
     */
    async initGame(): Promise<void> {
      // 重置状态
      this.resetGame()
      
      // 预创建空网格（首次点击后会被替换）
      this.grid = this.createEmptyGrid()
    },
    
    /**
     * 根据首次点击位置生成雷图
     * 只有首次点击后才调用此方法，确保首次点击不踩雷
     */
    async generateMinefield(firstClickRow: number, firstClickCol: number): Promise<void> {
      try {
        const response = await $fetch<{
          success: boolean
          data: { rows: number; cols: number; mines: number; grid: Cell[][] }
        }>('/api/generate-minefield', {
          params: {
            rows: this.config.rows,
            cols: this.config.cols,
            mines: this.config.mines,
            firstClickRow,
            firstClickCol
          }
        })
        
        if (response.success) {
          this.grid = response.data.grid
        }
      } catch (error) {
        console.error('生成雷图失败:', error)
        // 降级：使用客户端生成
        this.grid = this.createEmptyGrid()
      }
    },
    
    /**
     * 创建空网格
     */
    createEmptyGrid(): Cell[][] {
      const grid: Cell[][] = []
      for (let r = 0; r < this.config.rows; r++) {
        grid[r] = []
        for (let c = 0; c < this.config.cols; c++) {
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
      return grid
    },
    
    /**
     * 开始游戏（首次点击时调用）
     */
    startGame(row: number, col: number): void {
      if (this.status !== 'idle') return
      
      this.status = 'playing'
      this.startTimer()
      
      // 如果是第一格点击，生成雷图
      if (!this.firstClickMade) {
        this.firstClickMade = true
        this.generateMinefield(row, col)
      }
    },
    
    /**
     * 翻开格子
     */
    revealCell(row: number, col: number): void {
      const cell = this.grid[row]?.[col]
      if (!cell || cell.isRevealed || cell.isFlagged || this.status === 'won' || this.status === 'lost') {
        return
      }
      
      // 如果还没开始游戏（首次点击安全机制）
      if (this.status === 'idle') {
        this.startGame(row, col)
        
        // 重新获取已经生成的雷图
        // 由于 generateMinefield 是异步的，我们需要等待它完成
        // 这里使用轮询等待
        this.waitForGridReady(row, col)
        return
      }
      
      // 执行翻开
      this.doReveal(row, col)
    },
    
    /**
     * 等待网格准备就绪
     */
    async waitForGridReady(row: number, col: number): Promise<void> {
      let attempts = 0
      while (attempts < 50) {
        await new Promise(resolve => setTimeout(resolve, 50))
        
        const cell = this.grid[row]?.[col]
        if (cell && !cell.isRevealed) {
          this.doReveal(row, col)
          return
        }
        attempts++
      }
    },
    
    /**
     * 执行翻开操作
     */
    doReveal(row: number, col: number): void {
      const cell = this.grid[row]?.[col]
      if (!cell || cell.isRevealed || cell.isFlagged) return
      
      // 翻开格子
      cell.isRevealed = true
      this.revealedCount++
      
      // 踩雷了！
      if (cell.isMine) {
        this.gameOver(false)
        return
      }
      
      // 如果是空白格子（周围没有雷），自动展开周围格子
      if (cell.adjacentMines === 0) {
        this.expandEmptyCells(row, col)
      }
      
      // 检查胜利条件
      if (this.revealedCount >= this.totalNonMines) {
        this.gameOver(true)
      }
    },
    
    /**
     * 展开空白格子（递归）
     */
    expandEmptyCells(row: number, col: number): void {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue
          
          const nr = row + dr
          const nc = col + dc
          const neighbor = this.grid[nr]?.[nc]
          
          if (neighbor && !neighbor.isRevealed && !neighbor.isFlagged && !neighbor.isMine) {
            neighbor.isRevealed = true
            this.revealedCount++
            
            // 如果也是空白格子，继续展开
            if (neighbor.adjacentMines === 0) {
              this.expandEmptyCells(nr, nc)
            }
          }
        }
      }
    },
    
    /**
     * 标记/取消标记格子
     */
    toggleFlag(row: number, col: number): void {
      const cell = this.grid[row]?.[col]
      if (!cell || cell.isRevealed || this.status === 'won' || this.status === 'lost') {
        return
      }
      
      cell.isFlagged = !cell.isFlagged
      this.flagCount += cell.isFlagged ? 1 : -1
    },
    
    /**
     * 游戏结束
     */
    gameOver(won: boolean): void {
      this.status = won ? 'won' : 'lost'
      this.stopTimer()
      
      // 失败时显示所有雷
      if (!won) {
        for (let r = 0; r < this.config.rows; r++) {
          for (let c = 0; c < this.config.cols; c++) {
            const cell = this.grid[r][c]
            if (cell.isMine) {
              cell.isRevealed = true
            }
          }
        }
      }
    },
    
    /**
     * 重置游戏
     */
    resetGame(): void {
      this.stopTimer()
      this.timer = 0
      this.status = 'idle'
      this.revealedCount = 0
      this.flagCount = 0
      this.firstClickMade = false
      this.grid = []
    },
    
    /**
     * 更新配置
     */
    updateConfig(newConfig: Partial<GameConfig>): void {
      this.config = { ...this.config, ...newConfig }
      saveConfig(this.config)
      this.initGame()
    },
    
    /**
     * 开始计时器
     */
    startTimer(): void {
      if (this.timerInterval) return
      
      this.timerInterval = setInterval(() => {
        this.timer++
        // 防止计时器溢出（999分59秒）
        if (this.timer >= 59999) {
          this.timer = 59999
        }
      }, 1000)
    },
    
    /**
     * 停止计时器
     */
    stopTimer(): void {
      if (this.timerInterval) {
        clearInterval(this.timerInterval)
        this.timerInterval = null
      }
    },
    
    /**
     * 重新开始游戏
     */
    restart(): void {
      this.resetGame()
      this.initGame()
    }
  }
})
