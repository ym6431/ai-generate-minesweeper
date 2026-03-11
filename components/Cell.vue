<script setup lang="ts">
/**
 * Cell 组件 - 单个扫雷格子
 * 
 * 处理格子的渲染和交互事件
 */

import { useGameStore, type Cell as CellType } from '~/stores/useGameStore'
import { useDevice } from '~/composables/useDevice'

// Props
const props = defineProps<{
  cell: CellType
}>()

// Store
const gameStore = useGameStore()

// 设备检测
const { isTouchDevice } = useDevice()

// 格子数字颜色映射
const numberColors: Record<number, string> = {
  1: '#3b82f6', // blue
  2: '#10b981', // green
  3: '#ef4444', // red
  4: '#8b5cf6', // purple
  5: '#f59e0b', // amber
  6: '#06b6d4', // cyan
  7: '#374151', // gray-700
  8: '#111827', // gray-900
}

// 计算数字颜色样式
const numberStyle = computed(() => {
  if (props.cell.adjacentMines > 0 && props.cell.adjacentMines <= 8) {
    return { color: numberColors[props.cell.adjacentMines] }
  }
  return {}
})

// 格子类名
const cellClasses = computed(() => {
  return {
    'revealed': props.cell.isRevealed,
    'unrevealed': !props.cell.isRevealed,
    'is-mine': props.cell.isRevealed && props.cell.isMine,
    'is-flagged': props.cell.isFlagged && !props.cell.isRevealed,
  }
})

// 桌面端：右键标记
function handleRightClick(event: MouseEvent) {
  event.preventDefault()
  if (!props.cell.isRevealed) {
    gameStore.toggleFlag(props.cell.row, props.cell.col)
  }
}

// 桌面端：左键翻开
function handleLeftClick() {
  if (!props.cell.isRevealed && !props.cell.isFlagged) {
    gameStore.revealCell(props.cell.row, props.cell.col)
  }
}

// 触摸端：单击标记，双击翻开
function handleTouchClick() {
  if (isTouchDevice.value && !props.cell.isRevealed) {
    gameStore.toggleFlag(props.cell.row, props.cell.col)
  }
}

// 触摸端：双击翻开
function handleTouchDoubleClick() {
  if (isTouchDevice.value && !props.cell.isRevealed && !props.cell.isFlagged) {
    gameStore.revealCell(props.cell.row, props.cell.col)
  }
}
</script>

<template>
  <div
    class="mine-cell"
    :class="cellClasses"
    @click.prevent="handleTouchClick"
    @dblclick.prevent="handleTouchDoubleClick"
    @contextmenu.prevent="handleRightClick"
    @click.left="isTouchDevice ? undefined : handleLeftClick()"
  >
    <!-- 旗帜标记 -->
    <span v-if="cell.isFlagged && !cell.isRevealed" class="flag-icon">
      🚩
    </span>
    
    <!-- 地雷 -->
    <span v-else-if="cell.isRevealed && cell.isMine" class="mine-icon">
      💣
    </span>
    
    <!-- 数字 -->
    <span
      v-else-if="cell.isRevealed && cell.adjacentMines > 0"
      class="number"
      :style="numberStyle"
    >
      {{ cell.adjacentMines }}
    </span>
  </div>
</template>

<style lang="scss" scoped>
.mine-cell {
  --size: 1.75rem;
  width: var(--size);
  height: var(--size);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  user-select: none;
  transition: all 0.1s cubic-bezier(0.4, 0, 0.2, 1);
  font-size: 0.875rem;
  border-radius: 4px;
  cursor: pointer;
  position: relative;

  @media (min-width: 640px) {
    --size: 2.1rem;
    font-size: 1rem;
  }
  @media (min-width: 768px) {
    --size: 2.4rem;
    font-size: 1.125rem;
  }

  &.unrevealed {
    background: linear-gradient(145deg, #475569, #334155);
    box-shadow: 
      2px 2px 4px rgba(0, 0, 0, 0.3),
      inset 1px 1px 1px rgba(255, 255, 255, 0.1);
    
    &:hover {
      background: linear-gradient(145deg, #53647a, #3d4e66);
      transform: translateY(-1px);
      box-shadow: 
        3px 3px 6px rgba(0, 0, 0, 0.4),
        inset 1px 1px 1px rgba(255, 255, 255, 0.15);
    }
    
    &:active {
      transform: translateY(1px);
      box-shadow: 
        1px 1px 2px rgba(0, 0, 0, 0.5),
        inset 1px 1px 1px rgba(255, 255, 255, 0.05);
    }
  }

  &.revealed {
    background-color: #1e293b;
    box-shadow: inset 2px 2px 4px rgba(0, 0, 0, 0.4);
    cursor: default;

    &.is-mine {
      background-color: #ef4444;
      box-shadow: 0 0 15px rgba(239, 68, 68, 0.5), inset 2px 2px 4px rgba(0, 0, 0, 0.4);
    }
  }

  .flag-icon {
    font-size: 1.1em;
    filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.3));
    animation: pop-in 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }

  .mine-icon {
    font-size: 1.1em;
    animation: explode 0.4s cubic-bezier(0.36, 0, 0.66, -0.56) alternate;
  }

  .number {
    text-shadow: 1px 1px 0px rgba(0, 0, 0, 0.2);
  }
}

@keyframes pop-in {
  0% { transform: scale(0) rotate(-20deg); opacity: 0; }
  100% { transform: scale(1) rotate(0); opacity: 1; }
}

@keyframes explode {
  0% { transform: scale(1); }
  50% { transform: scale(1.4); }
  100% { transform: scale(1); }
}
</style>