import { beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { useCountdown } from './useCountdown'
import { appState, defaultState } from './usePersistentState'

describe('countdown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    Object.assign(appState, defaultState())
  })

  it('starts, pauses, resumes and finishes from wall-clock time', () => {
    vi.setSystemTime(new Date('2026-07-16T00:00:00Z'))
    const finished = vi.fn()
    const scope = effectScope()
    const timer = scope.run(() => useCountdown(finished))!
    timer.setInput({ hours: 0, minutes: 0, seconds: 2 })

    expect(timer.start()).toBe(true)
    vi.advanceTimersByTime(800)
    timer.pause()
    expect(timer.state.status).toBe('paused')
    expect(timer.remainingMs.value).toBe(1200)

    timer.resume()
    vi.advanceTimersByTime(1200)
    expect(timer.state.status).toBe('finished')
    expect(finished).toHaveBeenCalledOnce()
    scope.stop()
  })

  it('refuses to start a zero duration', () => {
    const scope = effectScope()
    const timer = scope.run(() => useCountdown())!
    timer.setInput({ hours: 0, minutes: 0, seconds: 0 })
    expect(timer.start()).toBe(false)
    expect(timer.error.value).toContain('大于 0')
    scope.stop()
  })
})
