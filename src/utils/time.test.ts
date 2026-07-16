import { describe, expect, it } from 'vitest'
import { formatClock, formatDuration, normalizeCountdownInput } from './time'

describe('time formatting', () => {
  const morning = new Date(2026, 6, 16, 9, 5, 7)

  it('formats a 24-hour clock with seconds', () => {
    const result = formatClock(morning, { hourCycle: '24', precision: 'second' })
    expect(result.time).toBe('09:05:07')
    expect(result.period).toBe('')
    expect(result.date).toContain('2026')
  })

  it('formats a 12-hour clock without seconds and an explicit period', () => {
    const result = formatClock(morning, { hourCycle: '12', precision: 'minute' })
    expect(result.time).toBe('09:05')
    expect(result.period).toBe('AM')
  })

  it('normalizes overflow, negatives and invalid values', () => {
    expect(normalizeCountdownInput({ hours: -2, minutes: 90, seconds: Number.NaN })).toEqual({
      hours: 1,
      minutes: 30,
      seconds: 0,
    })
  })

  it('rounds a running duration upward for display', () => {
    expect(formatDuration(61_001)).toBe('00:01:02')
    expect(formatDuration(-1)).toBe('00:00:00')
  })
})
