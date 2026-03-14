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
      <div class="game-layout">
        <!-- 游戏主体 -->
        <div class="game-primary">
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
        </div>

        <!-- 侧边菜单/设置 -->
        <aside class="game-aside">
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
        </aside>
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
  max-width: 1200px;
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
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  width: 100%;
}

.game-layout {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  align-items: center;
  justify-content: center;

  // 当屏幕宽度足够或处于横屏模式且高度不至于太小时，切换为并排布局
  @media (min-width: 1024px), (orientation: landscape) and (min-height: 500px) {
    flex-direction: row;
    align-items: flex-start;
    justify-content: center; // 整体居中显示
    gap: 4rem; // 增加间距防止拥挤
  }
}

.game-primary {
  flex: 0 1 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
}

.game-aside {
  flex: 0 0 350px;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  min-width: 0;
  
  @media (max-width: 1023px) and (orientation: portrait) {
    flex: 1;
    width: 100%;
    max-width: 400px;
  }
}

.board-wrapper {
  display: flex;
  justify-content: center;
  margin: 1.5rem 0;
  max-width: 100%;
}

.settings-wrapper {
  width: 100%;
}

.instructions {
  text-align: center;
  font-size: 0.875rem;
  color: #64748b;
  font-weight: 500;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.05);

  p { margin: 0; }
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