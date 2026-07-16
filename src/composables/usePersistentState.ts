import { reactive, watch } from 'vue'
import type { PersistedAppStateV1 } from '../types'

const STORAGE_KEY = 'blue-time:state'

export const defaultState = (): PersistedAppStateV1 => ({
  version: 1,
  theme: 'ocean',
  clock: { hourCycle: '24', precision: 'second' },
  countdown: {
    input: { hours: 0, minutes: 25, seconds: 0 },
    status: 'idle',
    remainingMs: 25 * 60 * 1000,
    targetEndAt: null,
  },
})

export function parseStoredState(raw: string | null): PersistedAppStateV1 {
  if (!raw) return defaultState()
  try {
    const value = JSON.parse(raw) as Partial<PersistedAppStateV1>
    if (value.version !== 1 || !value.clock || !value.countdown) return defaultState()
    const defaults = defaultState()
    const themes = ['ocean', 'violet', 'emerald', 'sunset', 'graphite'] as const
    const theme = themes.includes(value.theme as (typeof themes)[number])
      ? value.theme as (typeof themes)[number]
      : 'ocean'
    const hourCycle = value.clock.hourCycle === '12' ? '12' : '24'
    const precision = value.clock.precision === 'minute' ? 'minute' : 'second'
    const input = value.countdown.input
    if (!input || ![input.hours, input.minutes, input.seconds].every(Number.isFinite)) return defaults
    const status = ['idle', 'running', 'paused', 'finished'].includes(value.countdown.status ?? '')
      ? value.countdown.status!
      : 'idle'
    return {
      version: 1,
      theme,
      clock: { hourCycle, precision },
      countdown: {
        input: {
          hours: Math.max(0, Math.floor(input.hours)),
          minutes: Math.max(0, Math.floor(input.minutes)),
          seconds: Math.max(0, Math.floor(input.seconds)),
        },
        status,
        remainingMs: Math.max(0, Number(value.countdown.remainingMs) || 0),
        targetEndAt: Number.isFinite(value.countdown.targetEndAt)
          ? Number(value.countdown.targetEndAt)
          : null,
      },
    }
  } catch {
    return defaultState()
  }
}

const initial = typeof localStorage === 'undefined' ? defaultState() : parseStoredState(localStorage.getItem(STORAGE_KEY))
export const appState = reactive<PersistedAppStateV1>(initial)

if (typeof localStorage !== 'undefined') {
  watch(
    appState,
    (value) => localStorage.setItem(STORAGE_KEY, JSON.stringify(value)),
    { deep: true },
  )
}
