<script setup lang="ts">
/**
 * GameOverModal 组件 - 游戏结束弹窗
 */

import { useGameStore } from '~/stores/useGameStore'

// Store
const gameStore = useGameStore()

// 是否显示弹窗
const showModal = computed(() => {
  return gameStore.status === 'won' || gameStore.status === 'lost'
})

// 弹窗标题
const modalTitle = computed(() => {
  return gameStore.status === 'won' ? '🎉 恭喜获胜！' : '💥 游戏结束'
})

// 重新开始
function handleRestart() {
  gameStore.restart()
}
</script>

<template>
  <Transition name="modal">
    <div v-if="showModal" class="modal-overlay" @click.self="handleRestart">
      <div class="modal-content" :class="gameStore.status">
        <div class="modal-icon">
          {{ gameStore.status === 'won' ? '🏆' : '💣' }}
        </div>
        
        <h2 class="modal-title">{{ modalTitle }}</h2>
        
        <div class="stats-grid">
          <div class="stat-item">
            <span class="stat-label">用时</span>
            <span class="stat-value">{{ gameStore.formattedTime }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">雷数</span>
            <span class="stat-value">{{ gameStore.config.mines }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">模式</span>
            <span class="stat-value">{{ gameStore.config.rows }}×{{ gameStore.config.cols }}</span>
          </div>
        </div>
        
        <button class="restart-button" @click="handleRestart">
          <span class="icon">🔄</span>
          <span class="text">再来一局</span>
        </button>
      </div>
    </div>
  </Transition>
</template>

<style lang="scss" scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1.5rem;
}

.modal-content {
  background: #1e293b;
  border-radius: 24px;
  padding: 2.5rem;
  width: 100%;
  max-width: 400px;
  text-align: center;
  box-shadow: 
    0 25px 50px -12px rgba(0, 0, 0, 0.5),
    0 0 0 1px rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.05);
  transform: scale(1);

  &.won {
    border-top: 4px solid #f59e0b;
    .modal-icon { color: #f59e0b; }
    .modal-title { color: #fbbf24; }
  }

  &.lost {
    border-top: 4px solid #ef4444;
    .modal-icon { color: #ef4444; }
    .modal-title { color: #f87171; }
  }
}

.modal-icon {
  font-size: 5rem;
  margin-bottom: 1.5rem;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3));
}

.modal-title {
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 2rem;
  letter-spacing: -0.025em;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  background: rgba(0, 0, 0, 0.2);
  padding: 1.25rem;
  border-radius: 16px;
  margin-bottom: 2.5rem;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stat-label {
  font-size: 0.75rem;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.stat-value {
  font-family: 'Courier New', Courier, monospace;
  font-weight: 700;
  font-size: 1.125rem;
  color: #f8fafc;
}

.restart-button {
  width: 100%;
  padding: 1rem;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  border: none;
  border-radius: 14px;
  font-size: 1.125rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(37, 99, 235, 0.4);
    filter: brightness(1.1);
  }

  &:active {
    transform: translateY(0);
  }

  .icon {
    font-size: 1.25rem;
  }
}

// Transitions
.modal-enter-active, .modal-leave-active {
  transition: opacity 0.3s ease;
  .modal-content {
    transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
}

.modal-enter-from, .modal-leave-to {
  opacity: 0;
  .modal-content {
    transform: scale(0.9) translateY(20px);
  }
}
</style>