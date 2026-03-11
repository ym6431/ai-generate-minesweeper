<script setup lang="ts">
/**
 * ControlBar 组件 - 游戏控制栏
 */

import { useGameStore } from '~/stores/useGameStore'

// Store
const gameStore = useGameStore()

// 表情符号映射
const emojiMap = {
  idle: '😊',      // 准备开始
  playing: '🙂',  // 进行中
  won: '😎',      // 胜利
  lost: '😵'      // 失败
}

// 当前表情
const currentEmoji = computed(() => {
  if (gameStore.status === 'idle') return emojiMap.idle
  if (gameStore.status === 'won') return emojiMap.won
  if (gameStore.status === 'lost') return emojiMap.lost
  return emojiMap.playing
})

// 格式化雷数显示
const mineCountDisplay = computed(() => {
  const count = gameStore.remainingMines
  return count.toString().padStart(3, '0')
})

// 点击表情按钮重新开始
function handleRestart() {
  gameStore.restart()
}
</script>

<template>
  <div class="control-bar">
    <div class="control-item mine-counter">
      <span class="label">💣</span>
      <div class="lcd-display">{{ mineCountDisplay }}</div>
    </div>
    
    <button
      class="restart-btn"
      @click="handleRestart"
      aria-label="重新开始"
    >
      <span class="emoji">{{ currentEmoji }}</span>
    </button>
    
    <div class="control-item timer">
      <span class="label">⏱️</span>
      <div class="lcd-display">{{ gameStore.formattedTime }}</div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.control-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  background: linear-gradient(to right, #1e293b, #334155);
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  margin-bottom: 1.5rem;
  width: 100%;
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.control-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;

  .label {
    font-size: 1.25rem;
    filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.2));
  }
}

.lcd-display {
  background-color: #000;
  color: #ef4444;
  font-family: 'Courier New', Courier, monospace;
  font-weight: 900;
  font-size: 1.5rem;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  min-width: 80px;
  text-align: center;
  box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.1), 0 2px 4px rgba(0, 0, 0, 0.5);
  border: 1px solid #334155;
  letter-spacing: 2px;
  text-shadow: 0 0 5px rgba(239, 68, 68, 0.5);
}

.restart-btn {
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 50%;
  border: none;
  background: linear-gradient(145deg, #fcd34d, #f59e0b);
  box-shadow: 
    0 4px 10px rgba(0, 0, 0, 0.3),
    inset 2px 2px 4px rgba(255, 255, 255, 0.4);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  font-size: 2rem;

  &:hover {
    transform: scale(1.1) rotate(5deg);
    filter: brightness(1.1);
  }

  &:active {
    transform: scale(0.9);
    box-shadow: inset 2px 2px 4px rgba(0, 0, 0, 0.3);
  }

  .emoji {
    filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.1));
  }
}

@media (max-width: 480px) {
  .control-bar {
    padding: 0.75rem 1rem;
  }
  .lcd-display {
    font-size: 1.25rem;
    min-width: 60px;
    padding: 0.25rem 0.5rem;
  }
  .restart-btn {
    width: 3rem;
    height: 3rem;
    font-size: 1.75rem;
  }
}
</style>