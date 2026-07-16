<script setup lang="ts">
import { watchEffect } from 'vue'
import ThemePicker from './components/ThemePicker.vue'
import IcpFooter from './components/IcpFooter.vue'
import { appState } from './composables/usePersistentState'

watchEffect(() => {
  document.documentElement.dataset.theme = appState.theme
})
</script>

<template>
  <div class="app-shell">
    <div class="ambient ambient-one" aria-hidden="true"></div>
    <div class="ambient ambient-two" aria-hidden="true"></div>

    <header class="app-header glass-panel">
      <RouterLink class="brand" to="/" aria-label="Blue Time 当前时钟">
        <span class="brand-mark" aria-hidden="true"><span></span></span>
        <span>BLUE TIME</span>
      </RouterLink>
      <div class="header-actions">
        <nav class="main-nav" aria-label="主要导航">
          <RouterLink to="/">当前时间</RouterLink>
          <RouterLink to="/countdown">倒计时</RouterLink>
        </nav>
        <ThemePicker v-model="appState.theme" />
      </div>
    </header>

    <main class="main-content">
      <RouterView />
    </main>

    <IcpFooter />
  </div>
</template>
