<script setup lang="ts">
import { computed, ref } from 'vue'
import CountdownInput from '../components/CountdownInput.vue'
import FullscreenButton from '../components/FullscreenButton.vue'
import { useAlarmSound } from '../composables/useAlarmSound'
import { useCountdown } from '../composables/useCountdown'
import { useFullscreen } from '../composables/useFullscreen'
import type { CountdownInput as CountdownInputType } from '../types'

const alarm = useAlarmSound()
const audioUnlockedThisSession = ref(false)
const countdown = useCountdown(() => {
  if (audioUnlockedThisSession.value) void alarm.start()
})
const { isFullscreen, controlsVisible, notice, toggle } = useFullscreen()

const input = computed({
  get: () => countdown.state.input,
  set: (value: CountdownInputType) => countdown.setInput(value),
})
const isActive = computed(() => ['running', 'paused'].includes(countdown.state.status))
const statusLabel = computed(() => ({
  idle: '准备开始',
  running: '正在倒计时',
  paused: '已暂停',
  finished: '时间到',
}[countdown.state.status]))

const quickSet = (minutes: number) => countdown.setInput({ hours: 0, minutes, seconds: 0 })
const start = async () => {
  await alarm.unlock()
  audioUnlockedThisSession.value = true
  countdown.start()
}
const resume = async () => {
  await alarm.unlock()
  audioUnlockedThisSession.value = true
  countdown.resume()
}
const reset = () => {
  alarm.stop()
  countdown.reset()
}
const dismiss = () => {
  alarm.stop()
  countdown.dismissFinished()
}
</script>

<template>
  <div class="page countdown-page" :class="{ finished: countdown.state.status === 'finished' }">
    <section class="hero-card countdown-hero glass-panel" aria-label="倒计时">
      <div class="hero-top fullscreen-secondary">
        <div>
          <span class="eyebrow">COUNTDOWN</span>
          <h1>专注倒计时</h1>
        </div>
        <FullscreenButton :active="isFullscreen" @toggle="toggle" />
      </div>

      <div class="countdown-display" role="timer" aria-live="polite" :aria-label="`剩余时间 ${countdown.display}`">
        <span>{{ countdown.display }}</span>
        <p class="countdown-status">
          <i :class="countdown.state.status"></i>{{ statusLabel }}
        </p>
      </div>

      <div class="progress-track fullscreen-secondary" aria-hidden="true">
        <span :style="{ transform: `scaleX(${countdown.progress})` }"></span>
      </div>

      <div class="timer-actions fullscreen-secondary">
        <button v-if="countdown.state.status === 'idle'" class="primary-button" type="button" @click="start">
          <span class="play-icon" aria-hidden="true"></span>开始计时
        </button>
        <button v-if="countdown.state.status === 'running'" class="primary-button" type="button" @click="countdown.pause">暂停</button>
        <button v-if="countdown.state.status === 'paused'" class="primary-button" type="button" @click="resume">继续</button>
        <button v-if="isActive" class="secondary-button" type="button" @click="reset">重置</button>
        <button v-if="countdown.state.status === 'finished'" class="primary-button alarm-stop" type="button" @click="dismiss">停止提醒</button>
      </div>
    </section>

    <section class="settings-card glass-panel fullscreen-secondary" aria-labelledby="duration-title">
      <div class="section-heading">
        <div>
          <span class="eyebrow">DURATION</span>
          <h2 id="duration-title">设置时长</h2>
        </div>
        <span class="saved-hint">自动保存</span>
      </div>

      <CountdownInput v-model="input" :disabled="isActive" />
      <div class="quick-times" aria-label="快捷时长">
        <button v-for="minutes in [5, 10, 25, 60]" :key="minutes" type="button" :disabled="isActive" @click="quickSet(minutes)">
          {{ minutes }} 分钟
        </button>
      </div>
      <p v-if="countdown.error" class="field-error" role="alert">{{ countdown.error }}</p>
    </section>

    <p v-if="notice" class="notice" role="status">{{ notice }}</p>

    <div v-if="isFullscreen" class="fullscreen-toolbar" :class="{ visible: controlsVisible }">
      <button v-if="countdown.state.status === 'running'" class="toolbar-button" type="button" @click="countdown.pause">暂停</button>
      <button v-if="countdown.state.status === 'paused'" class="toolbar-button" type="button" @click="resume">继续</button>
      <button v-if="countdown.state.status === 'finished'" class="toolbar-button alarm-stop" type="button" @click="dismiss">停止提醒</button>
      <FullscreenButton :active="true" @toggle="toggle" />
    </div>
  </div>
</template>
