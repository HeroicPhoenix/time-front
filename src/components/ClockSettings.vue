<script setup lang="ts">
import type { ClockPreferences } from '../types'

defineProps<{ preferences: ClockPreferences }>()
</script>

<template>
  <section class="settings-card glass-panel" aria-labelledby="clock-settings-title">
    <div class="section-heading">
      <div>
        <span class="eyebrow">DISPLAY</span>
        <h2 id="clock-settings-title">显示设置</h2>
      </div>
      <span class="saved-hint">自动保存</span>
    </div>

    <div class="setting-row">
      <span>时间制式</span>
      <div class="segmented" role="group" aria-label="时间制式">
        <button type="button" :class="{ active: preferences.hourCycle === '24' }" @click="preferences.hourCycle = '24'">24 小时</button>
        <button type="button" :class="{ active: preferences.hourCycle === '12' }" @click="preferences.hourCycle = '12'">12 小时</button>
      </div>
    </div>
    <div class="setting-row">
      <span>显示精度</span>
      <div class="segmented" role="group" aria-label="显示精度">
        <button type="button" :class="{ active: preferences.precision === 'second' }" @click="preferences.precision = 'second'">显示秒</button>
        <button type="button" :class="{ active: preferences.precision === 'minute' }" @click="preferences.precision = 'minute'">仅时分</button>
      </div>
    </div>
  </section>
</template>
