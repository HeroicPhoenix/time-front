<script setup lang="ts">
import ClockSettings from '../components/ClockSettings.vue'
import FullscreenButton from '../components/FullscreenButton.vue'
import { useClock } from '../composables/useClock'
import { useFullscreen } from '../composables/useFullscreen'

const { formatted, preferences } = useClock()
const { isFullscreen, controlsVisible, notice, toggle } = useFullscreen()
</script>

<template>
  <div class="page clock-page">
    <section class="hero-card glass-panel" aria-label="当前时间">
      <div class="hero-top fullscreen-secondary">
        <div>
          <span class="eyebrow">LOCAL TIME</span>
          <h1>此刻时间</h1>
        </div>
        <FullscreenButton :active="isFullscreen" @toggle="toggle" />
      </div>

      <div class="clock-display" aria-live="off" :aria-label="`${formatted.date} ${formatted.time} ${formatted.period}`">
        <div class="time-line">
          <span class="main-time">{{ formatted.time }}</span>
          <span v-if="formatted.period" class="period">{{ formatted.period }}</span>
        </div>
        <p class="date-line">{{ formatted.date }}</p>
      </div>

      <div class="status-pill fullscreen-secondary">
        <span class="live-dot"></span>
        本地时间 · 实时同步
      </div>
    </section>

    <ClockSettings class="fullscreen-secondary" :preferences="preferences" />

    <p v-if="notice" class="notice" role="status">{{ notice }}</p>

    <div v-if="isFullscreen" class="fullscreen-toolbar" :class="{ visible: controlsVisible }">
      <FullscreenButton :active="true" @toggle="toggle" />
    </div>
  </div>
</template>
