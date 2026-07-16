import { computed, getCurrentInstance, onBeforeUnmount, readonly, ref } from 'vue'
import { appState } from './usePersistentState'
import { formatDuration, inputToMilliseconds, normalizeCountdownInput } from '../utils/time'
import type { CountdownInput } from '../types'

export function useCountdown(onFinished?: () => void) {
  const remainingMs = ref(appState.countdown.remainingMs)
  const error = ref('')
  let timer: number | null = null

  const stopTimer = () => {
    if (timer !== null) window.clearInterval(timer)
    timer = null
  }

  const tick = () => {
    if (appState.countdown.status !== 'running' || !appState.countdown.targetEndAt) return
    remainingMs.value = Math.max(0, appState.countdown.targetEndAt - Date.now())
    appState.countdown.remainingMs = remainingMs.value
    if (remainingMs.value <= 0) {
      stopTimer()
      appState.countdown.status = 'finished'
      appState.countdown.targetEndAt = null
      onFinished?.()
    }
  }

  const runTimer = () => {
    stopTimer()
    tick()
    if (appState.countdown.status === 'running') timer = window.setInterval(tick, 200)
  }

  const setInput = (input: Partial<CountdownInput>) => {
    const normalized = normalizeCountdownInput(input)
    Object.assign(appState.countdown.input, normalized)
    if (appState.countdown.status === 'idle') {
      remainingMs.value = inputToMilliseconds(normalized)
      appState.countdown.remainingMs = remainingMs.value
    }
    error.value = ''
  }

  const start = () => {
    const normalized = normalizeCountdownInput(appState.countdown.input)
    setInput(normalized)
    const duration = inputToMilliseconds(normalized)
    if (duration <= 0) {
      error.value = '请先设置一个大于 0 的倒计时时长'
      return false
    }
    remainingMs.value = duration
    appState.countdown.remainingMs = duration
    appState.countdown.targetEndAt = Date.now() + duration
    appState.countdown.status = 'running'
    error.value = ''
    runTimer()
    return true
  }

  const pause = () => {
    if (appState.countdown.status !== 'running') return
    tick()
    stopTimer()
    appState.countdown.status = 'paused'
    appState.countdown.targetEndAt = null
  }

  const resume = () => {
    if (appState.countdown.status !== 'paused' || remainingMs.value <= 0) return
    appState.countdown.targetEndAt = Date.now() + remainingMs.value
    appState.countdown.status = 'running'
    runTimer()
  }

  const reset = () => {
    stopTimer()
    const duration = inputToMilliseconds(normalizeCountdownInput(appState.countdown.input))
    remainingMs.value = duration
    Object.assign(appState.countdown, {
      status: 'idle',
      remainingMs: duration,
      targetEndAt: null,
    })
    error.value = ''
  }

  const dismissFinished = () => {
    if (appState.countdown.status === 'finished') reset()
  }

  // Reconcile a persisted running timer against wall-clock time after refresh.
  if (appState.countdown.status === 'running') {
    if (appState.countdown.targetEndAt && appState.countdown.targetEndAt > Date.now()) runTimer()
    else {
      remainingMs.value = 0
      appState.countdown.remainingMs = 0
      appState.countdown.targetEndAt = null
      appState.countdown.status = 'finished'
    }
  }

  if (getCurrentInstance()) onBeforeUnmount(stopTimer)

  return {
    state: appState.countdown,
    remainingMs: readonly(remainingMs),
    display: computed(() => formatDuration(remainingMs.value)),
    progress: computed(() => {
      const total = inputToMilliseconds(normalizeCountdownInput(appState.countdown.input))
      return total ? Math.max(0, Math.min(1, remainingMs.value / total)) : 0
    }),
    error: readonly(error),
    setInput,
    start,
    pause,
    resume,
    reset,
    dismissFinished,
  }
}
