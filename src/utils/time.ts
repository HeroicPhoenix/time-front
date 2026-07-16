import type { ClockPreferences, CountdownInput } from '../types'

export interface FormattedClock {
  time: string
  period: string
  date: string
}

export function formatClock(date: Date, preferences: ClockPreferences): FormattedClock {
  const showSeconds = preferences.precision === 'second'
  const timeParts = new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: showSeconds ? '2-digit' : undefined,
    hour12: preferences.hourCycle === '12',
  }).formatToParts(date)

  const value = (type: Intl.DateTimeFormatPartTypes) =>
    timeParts.find((part) => part.type === type)?.value ?? ''
  const clock = [value('hour'), value('minute'), showSeconds ? value('second') : '']
    .filter(Boolean)
    .join(':')

  return {
    time: clock,
    period: value('dayPeriod').replace('上午', 'AM').replace('下午', 'PM'),
    date: new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    }).format(date),
  }
}

export function normalizeCountdownInput(input: Partial<CountdownInput>): CountdownInput {
  const safeInteger = (value: unknown) => {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? Math.max(0, Math.floor(parsed)) : 0
  }
  const totalSeconds = Math.min(
    safeInteger(input.hours) * 3600 + safeInteger(input.minutes) * 60 + safeInteger(input.seconds),
    359_999,
  )
  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  }
}

export function inputToMilliseconds(input: CountdownInput): number {
  return (input.hours * 3600 + input.minutes * 60 + input.seconds) * 1000
}

export function formatDuration(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return [hours, minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':')
}
