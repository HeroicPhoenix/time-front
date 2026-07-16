export type HourCycle = '12' | '24'
export type ClockPrecision = 'minute' | 'second'
export type CountdownStatus = 'idle' | 'running' | 'paused' | 'finished'
export type AppTheme = 'ocean' | 'violet' | 'emerald' | 'sunset' | 'graphite'

export interface ClockPreferences {
  hourCycle: HourCycle
  precision: ClockPrecision
}

export interface CountdownInput {
  hours: number
  minutes: number
  seconds: number
}

export interface CountdownState {
  input: CountdownInput
  status: CountdownStatus
  remainingMs: number
  targetEndAt: number | null
}

export interface PersistedAppStateV1 {
  version: 1
  theme: AppTheme
  clock: ClockPreferences
  countdown: CountdownState
}
