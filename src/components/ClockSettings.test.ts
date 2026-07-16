import { describe, expect, it } from 'vitest'
import { createApp, nextTick, reactive } from 'vue'
import ClockSettings from './ClockSettings.vue'
import type { ClockPreferences } from '../types'

describe('ClockSettings', () => {
  it('updates hour cycle and precision from accessible controls', async () => {
    const preferences = reactive<ClockPreferences>({ hourCycle: '24', precision: 'second' })
    const host = document.createElement('div')
    document.body.append(host)
    const app = createApp(ClockSettings, { preferences })
    app.mount(host)
    const buttons = host.querySelectorAll('button')
    buttons[1]!.click()
    buttons[3]!.click()
    await nextTick()
    expect(preferences.hourCycle).toBe('12')
    expect(preferences.precision).toBe('minute')
    app.unmount()
    host.remove()
  })
})
