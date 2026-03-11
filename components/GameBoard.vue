<script setup lang="ts">
/**
 * GameBoard 组件 - 游戏棋盘
 * 
 * 负责渲染整个雷区网格
 */

import { useGameStore } from '~/stores/useGameStore'

// Store
const gameStore = useGameStore()

// 响应式网格样式
const gridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${gameStore.config.cols}, auto)`,
}))
</script>

<template>
  <div class="game-board-container">
    <div class="mine-grid" :style="gridStyle">
      <!-- 遍历渲染所有格子 -->
      <template v-for="(row, rowIndex) in gameStore.grid" :key="rowIndex">
        <Cell
          v-for="cell in row"
          :key="`${cell.row}-${cell.col}`"
          :cell="cell"
        />
      </template>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.game-board-container {
  display: inline-block;
  padding: 0.75rem;
  background-color: #334155;
  border-radius: 12px;
  box-shadow: 
    0 10px 25px -5px rgba(0, 0, 0, 0.4),
    0 8px 10px -6px rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.05);
  max-width: 100%;
  overflow: hidden;
}

.mine-grid {
  display: grid;
  gap: 4px;
  justify-content: center;
  margin: 0 auto;
  
  @media (max-width: 640px) {
    gap: 3px;
  }
}
</style>