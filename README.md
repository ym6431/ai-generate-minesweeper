# 现代化扫雷 PWA 游戏 (Minesweeper)

基于 **Nuxt 3**, **Pinia** 和 **SCSS** 构建的现代化、高性能扫雷游戏。支持桌面端与移动端触摸交互，并提供完整的 PWA 支持。

![Nuxt 3](https://img.shields.io/badge/Nuxt-3.15+-00DC82?logo=nuxt.js&logoColor=white)
![Vue 3](https://img.shields.io/badge/Vue-3.5+-4FC08D?logo=vue.js&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-Passing-6E9F18?logo=vitest&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-Supported-5A0FC8?logo=pwa&logoColor=white)

## ✨ 特性

- 🎮 **经典玩法**：原汁原味的扫雷体验，提供简单、中等、困难三种预设难度。
- 📱 **智能交互**：
  - **桌面端**：左键翻开格子，右键标记旗帜。
  - **移动端/触摸屏**：单击标记旗帜，双击翻开格子（专为触摸优化）。
- 🛡️ **首扫安全机制**：确保玩家第一次点击的位置及其周围 3x3 区域永远不是地雷。
- 🚀 **PWA 支持**：可安装至桌面或手机桌面，支持离线运行。
- 🎨 **极简设计**：使用现代深色系 UI，动画平滑，响应式适配。
- 🧪 **测试覆盖**：项目包含完整的 Vitest 单元测试和组件测试。

## 🛠️ 技术栈

- **框架**: [Nuxt 3](https://nuxt.com/) (Vue 3 Composition API)
- **状态管理**: [Pinia](https://pinia.vuejs.org/)
- **测试框架**: [Vitest](https://vitest.dev/)
- **样式**: SCSS (CSS Variables)
- **API**: Nitro (Server-side minefield generation)
- **PWA**: `@vite-pwa/nuxt`

## 🚀 快速开始

### 安装依赖

```bash
pnpm install
```

### 启动开发服务器

```bash
pnpm dev
```

在浏览器中访问 `http://localhost:3000`。

### 构建生产版本

```bash
pnpm build
```

### 运行测试

```bash
# 运行所有测试
pnpm test

# 查看测试覆盖率
pnpm test:coverage
```

## 📂 项目结构

- `components/`: UI 组件（Cell, GameBoard, ControlBar 等）
- `composables/`: 组合式函数（如设备检测 logic）
- `stores/`: Pinia 游戏状态管理
- `server/api/`: 用于生成雷图的服务器端 API
- `server/utils/`: 雷图生成核心算法
- `assets/scss/`: 全局样式与变量

## 🛡️ 开源协议

MIT License
