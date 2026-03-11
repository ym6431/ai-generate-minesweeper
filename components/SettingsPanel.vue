<script setup lang="ts">
/**
 * SettingsPanel 组件 - 游戏设置面板
 */

import { useGameStore, type GameConfig } from '~/stores/useGameStore'

// Store
const gameStore = useGameStore()

// 本地配置状态
const localConfig = reactive<GameConfig>({
  rows: gameStore.config.rows,
  cols: gameStore.config.cols,
  mines: gameStore.config.mines
})

// 预设难度
const presets = [
  { name: '简单', rows: 9, cols: 9, mines: 10, icon: '🌱' },
  { name: '中等', rows: 16, cols: 16, mines: 40, icon: '🌲' },
  { name: '困难', rows: 16, cols: 30, mines: 99, icon: '🔥' }
]

// 验证雷数是否合理
function validateMines() {
  const maxMines = localConfig.rows * localConfig.cols - 1
  if (localConfig.mines > maxMines) {
    localConfig.mines = maxMines
  }
  if (localConfig.mines < 1) {
    localConfig.mines = 1
  }
}

// 应用设置
function applySettings() {
  validateMines()
  gameStore.updateConfig({
    rows: localConfig.rows,
    cols: localConfig.cols,
    mines: localConfig.mines
  })
}

// 应用预设
function applyPreset(preset: typeof presets[0]) {
  localConfig.rows = preset.rows
  localConfig.cols = preset.cols
  localConfig.mines = preset.mines
  applySettings()
}

// 检查是否是当前预设
function isCurrentPreset(preset: typeof presets[0]) {
  return localConfig.rows === preset.rows && 
         localConfig.cols === preset.cols && 
         localConfig.mines === preset.mines
}

// 监视配置变化
watch(() => localConfig.rows, validateMines)
watch(() => localConfig.cols, validateMines)
</script>

<template>
  <div class="settings-panel">
    <div class="panel-header">
      <span class="icon">⚙️</span>
      <h3>游戏设置</h3>
    </div>
    
    <div class="presets-container">
      <button
        v-for="preset in presets"
        :key="preset.name"
        class="preset-card"
        :class="{ active: isCurrentPreset(preset) }"
        @click="applyPreset(preset)"
      >
        <span class="preset-icon">{{ preset.icon }}</span>
        <span class="preset-name">{{ preset.name }}</span>
      </button>
    </div>
    
    <div class="controls-stack">
      <div class="control-group">
        <div class="label-row">
          <span class="label">行数</span>
          <span class="value">{{ localConfig.rows }}</span>
        </div>
        <input
          v-model.number="localConfig.rows"
          type="range"
          min="5"
          max="30"
          class="custom-range"
        />
      </div>
      
      <div class="control-group">
        <div class="label-row">
          <span class="label">列数</span>
          <span class="value">{{ localConfig.cols }}</span>
        </div>
        <input
          v-model.number="localConfig.cols"
          type="range"
          min="5"
          max="30"
          class="custom-range"
        />
      </div>
      
      <div class="control-group">
        <div class="label-row">
          <span class="label">雷数</span>
          <span class="value mines-value">{{ localConfig.mines }}</span>
        </div>
        <input
          v-model.number="localConfig.mines"
          type="range"
          min="1"
          :max="localConfig.rows * localConfig.cols - 1"
          class="custom-range mines-range"
        />
      </div>
    </div>
    
    <button class="apply-button" @click="applySettings">
      <span class="icon">🚀</span>
      开始新游戏
    </button>
  </div>
</template>

<style lang="scss" scoped>
.settings-panel {
  background: #1e293b;
  border-radius: 20px;
  padding: 1.5rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.05);
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  
  .icon { font-size: 1.25rem; }
  h3 {
    font-size: 1.25rem;
    font-weight: 700;
    color: #f8fafc;
  }
}

.presets-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
  margin-bottom: 2rem;
}

.preset-card {
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #94a3b8;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
    transform: translateY(-2px);
  }

  &.active {
    background: linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(37, 99, 235, 0.2));
    border-color: #3b82f6;
    color: #3b82f6;
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
  }

  .preset-icon { font-size: 1.5rem; }
  .preset-name { font-size: 0.875rem; font-weight: 600; }
}

.controls-stack {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.control-group {
  .label-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.75rem;
    
    .label {
      font-size: 0.875rem;
      font-weight: 600;
      color: #94a3b8;
    }
    .value {
      font-family: 'Courier New', Courier, monospace;
      font-weight: 700;
      color: #3b82f6;
      background: rgba(59, 130, 246, 0.1);
      padding: 0.125rem 0.5rem;
      border-radius: 4px;

      &.mines-value {
        color: #ef4444;
        background: rgba(239, 68, 68, 0.1);
      }
    }
  }
}

.custom-range {
  -webkit-appearance: none;
  width: 100%;
  height: 6px;
  background: #334155;
  border-radius: 3px;
  outline: none;

  &::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 18px;
    height: 18px;
    background: #3b82f6;
    border-radius: 50%;
    cursor: pointer;
    box-shadow: 0 0 10px rgba(59, 130, 246, 0.5);
    transition: transform 0.1s ease;
    
    &:hover { transform: scale(1.2); }
  }

  &.mines-range::-webkit-slider-thumb {
    background: #ef4444;
    box-shadow: 0 0 10px rgba(239, 68, 68, 0.5);
  }
}

.apply-button {
  width: 100%;
  padding: 1rem;
  background: linear-gradient(135deg, #1e293b, #0f172a);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 14px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  transition: all 0.2s ease;

  &:hover {
    background: #0f172a;
    border-color: #3b82f6;
    color: #3b82f6;
    transform: translateY(-2px);
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);
  }

  &:active {
    transform: translateY(0);
  }
}
</style>