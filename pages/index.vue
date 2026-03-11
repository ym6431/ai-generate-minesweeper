<script setup lang="ts">
/**
 * 首页 - 扫雷游戏主页面
 */

import { useGameStore } from '~/stores/useGameStore'
import { useDevice } from '~/composables/useDevice'

// Store
const gameStore = useGameStore()

// 设备检测
const { isTouchDevice } = useDevice()

// 页面标题
useHead({
  title: '扫雷游戏 - 极简现代版',
  meta: [
    { name: 'description', content: '现代化PWA扫雷游戏，支持触摸和桌面设备' }
  ]
})

// 页面加载时初始化游戏
onMounted(async () => {
  await gameStore.initGame()
})

// 触摸设备提示
const showTouchHint = ref(false)

// 显示触摸提示
function showHint() {
  if (isTouchDevice.value) {
    showTouchHint.value = true
    setTimeout(() => {
      showTouchHint.value = false
    }, 3000)
  }
}

// 首次点击时显示提示
onMounted(() => {
  if (isTouchDevice.value) {
    showHint()
  }
})
</script>

<template>
  <div class="app-container">
    <header class="app-header">
      <div class="header-content">
        <h1 class="logo">
          <span class="icon">💣</span>
          扫雷游戏
          <span class="badge" :class="{ touch: isTouchDevice }">
            {{ isTouchDevice ? '触摸模式' : '桌面模式' }}
          </span>
        </h1>
      </div>
    </header>

    <main class="main-content">
      <ControlBar />

      <div class="board-wrapper">
        <ClientOnly>
          <GameBoard />
          <template #fallback>
            <div class="loader-container">
              <div class="loader"></div>
            </div>
          </template>
        </ClientOnly>
      </div>

      <div class="settings-wrapper">
        <ClientOnly>
          <SettingsPanel />
        </ClientOnly>
      </div>

      <div class="instructions">
        <p v-if="isTouchDevice">
          📱 触摸模式：单击标记旗帜，双击翻开格子
        </p>
        <p v-else>
          🖱️ 桌面模式：左键翻开格子，右键标记旗帜
        </p>
      </div>
    </main>

    <GameOverModal />

    <Transition name="hint">
      <div v-if="showTouchHint" class="touch-hint">
        <p>👆 单击标记旗帜</p>
        <p>✌️ 双击翻开格子</p>
      </div>
    </Transition>

    <footer class="app-footer">
      <p>Made with ❤️ using Nuxt & SCSS</p>
    </footer>
  </div>
</template>

<style lang="scss">
// Global body style from main.scss will handle the background
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: rgba(30, 41, 59, 0.8);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  position: sticky;
  top: 0;
  z-index: 100;
  padding: 1rem 0;
}

.header-content {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 1.5rem;
  text-align: center;
}

.logo {
  font-size: 1.75rem;
  font-weight: 800;
  color: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  letter-spacing: -0.025em;

  .icon { font-size: 2rem; }
  
  .badge {
    font-size: 0.75rem;
    font-weight: 600;
    padding: 0.25rem 0.75rem;
    border-radius: 99px;
    background: #334155;
    color: #94a3b8;
    margin-left: 0.5rem;
    
    &.touch {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }
  }
}

.main-content {
  flex: 1;
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  width: 100%;
}

.board-wrapper {
  display: flex;
  justify-content: center;
  margin: 2rem 0;
}

.settings-wrapper {
  max-width: 400px;
  margin: 0 auto;
}

.instructions {
  text-align: center;
  margin-top: 2rem;
  font-size: 0.875rem;
  color: #64748b;
  font-weight: 500;
}

.loader-container {
  padding: 4rem;
  display: flex;
  justify-content: center;
}

.loader {
  width: 40px;
  height: 40px;
  border: 4px solid #334155;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.touch-hint {
  position: fixed;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  background: #3b82f6;
  color: white;
  padding: 1rem 1.5rem;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(59, 130, 246, 0.4);
  z-index: 200;
  text-align: center;
  font-weight: 600;

  p { margin: 0.25rem 0; }
}

.app-footer {
  text-align: center;
  padding: 2rem;
  color: #475569;
  font-size: 0.875rem;
}

// Hint transitions
.hint-enter-active, .hint-leave-active {
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.hint-enter-from, .hint-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(2rem);
}
</style>