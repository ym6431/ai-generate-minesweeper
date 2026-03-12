# Gemini Project Context: Minesweeper PWA (扫雷)

Modern, PWA-enabled Minesweeper game built with Nuxt 3, Pinia, and Vitest.

## Project Overview

- **Framework:** [Nuxt 3](https://nuxt.com/) (Vue 3)
- **State Management:** [Pinia](https://pinia.vuejs.org/)
- **Testing:** [Vitest](https://vitest.dev/) with `@nuxt/test-utils` and `happy-dom`
- **PWA:** Enabled via `@vite-pwa/nuxt`
- **Styling:** SCSS (located in `assets/scss/main.scss`)
- **Key Features:**
  - **Smart Interaction:** Automatically detects touch vs. desktop devices (Desktop: Left click to reveal, Right click to flag; Touch: Single tap to flag, Double tap to reveal).
  - **Server-side Generation:** Minefields are generated via a Nitro API (`/api/generate-minefield`) with a "first-click safety" guarantee.
  - **Persistent Settings:** Game configuration is saved in `localStorage`.
  - **Responsive Design:** Optimized for mobile and desktop play.

## Architecture

- **`components/`**: UI components (Cell, GameBoard, ControlBar, etc.).
- **`composables/`**: Shared logic, including `useDevice` for hardware detection.
- **`stores/`**: Pinia store (`useGameStore`) managing game state, timer, and grid.
- **`server/`**: Nitro server routes and utilities for minefield generation.
- **`pages/index.vue`**: Main entry point for the game.

## Commands

| Command | Action |
|---------|--------|
| `pnpm dev` | Start the development server |
| `pnpm build` | Build the application for production |
| `pnpm generate` | Static site generation (SSG) |
| `pnpm preview` | Preview the production build |
| `pnpm test` | Run Vitest test suites |
| `pnpm test:coverage` | Run tests and generate coverage report |
| `pnpm postinstall` | Nuxt prepare (generate types) |

## Development Conventions

- **Vue API:** Use Composition API with `<script setup>` and TypeScript.
- **Testing:** 
  - Follow the pattern: `filename.ts` -> `filename.test.ts` in the same directory.
  - Use `createTestingPinia` for store-dependent component tests.
  - Mock Nuxt globals (like `useState`, `computed`) when testing composables in isolation.
- **Styling:** Prefer modern SCSS with CSS variables for theming.
- **API:** Server logic should be extracted to `server/utils` for testability.

## Key Files

- `nuxt.config.ts`: Main project configuration, modules (Pinia, PWA), and SEO meta.
- `stores/useGameStore.ts`: Central logic for game flow, revealing cells, and win/loss conditions.
- `server/utils/minefield.ts`: Core algorithm for randomizing mines and calculating adjacent counts.
- `composables/useDevice.ts`: Detection logic for pointer types and touch capabilities.
