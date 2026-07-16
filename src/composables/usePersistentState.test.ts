import { describe, expect, it } from 'vitest'
import { parseStoredState } from './usePersistentState'

describe('persisted state', () => {
  it('uses safe defaults for malformed data', () => {
    const state = parseStoredState('{bad json')
    expect(state.clock).toEqual({ hourCycle: '24', precision: 'second' })
    expect(state.theme).toBe('ocean')
    expect(state.countdown.input.minutes).toBe(25)
  })

  it('keeps valid versioned preferences and countdown state', () => {
    const state = parseStoredState(JSON.stringify({
      version: 1,
      theme: 'violet',
      clock: { hourCycle: '12', precision: 'minute' },
      countdown: {
        input: { hours: 1, minutes: 2, seconds: 3 },
        status: 'paused',
        remainingMs: 10_000,
        targetEndAt: null,
      },
    }))
    expect(state.clock).toEqual({ hourCycle: '12', precision: 'minute' })
    expect(state.theme).toBe('violet')
    expect(state.countdown.status).toBe('paused')
    expect(state.countdown.remainingMs).toBe(10_000)
  })
})
