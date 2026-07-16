import { createApp, nextTick, ref } from 'vue'
import { describe, expect, it } from 'vitest'
import ThemePicker from './ThemePicker.vue'
import type { AppTheme } from '../types'

describe('ThemePicker', () => {
  it('opens the palette and selects another theme', async () => {
    const selected = ref<AppTheme>('ocean')
    const host = document.createElement('div')
    document.body.append(host)
    const app = createApp({
      components: { ThemePicker },
      setup: () => ({ selected }),
      template: '<ThemePicker v-model="selected" />',
    })
    app.mount(host)

    ;(host.querySelector('.theme-trigger') as HTMLButtonElement).click()
    await nextTick()
    const violet = [...host.querySelectorAll<HTMLButtonElement>('.theme-option')]
      .find((button) => button.textContent?.includes('暮光紫'))
    violet?.click()
    await nextTick()

    expect(selected.value).toBe('violet')
    expect(host.querySelector('.theme-trigger')?.getAttribute('aria-expanded')).toBe('false')
    app.unmount()
    host.remove()
  })
})
