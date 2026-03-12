/**
 * Nitro API 端点 - 生成扫雷游戏雷图
 * 
 * 根据客户端请求的参数生成随机的雷区分布
 * 包含首次点击安全机制：确保第一次点击的位置不是雷
 */
import { generateMinefield } from '../utils/minefield'

interface MinefieldRequest {
  rows: number
  cols: number
  mines: number
  firstClickRow?: number
  firstClickCol?: number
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
