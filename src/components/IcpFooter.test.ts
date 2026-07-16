import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp } from 'vue'

describe('IcpFooter runtime configuration', () => {
  afterEach(() => {
    delete window.__APP_CONFIG__
    vi.resetModules()
    document.body.innerHTML = ''
  })

  it('renders a configured ICP link', async () => {
    window.__APP_CONFIG__ = {
      ICP_FOOTER_VISIBLE: 'true',
      ICP_TEXT: '工信部备案测试',
      ICP_URL: 'https://beian.miit.gov.cn/',
    }
    const { default: IcpFooter } = await import('./IcpFooter.vue')
    const host = document.createElement('div')
    document.body.append(host)
    const app = createApp(IcpFooter)
    app.mount(host)

    const link = host.querySelector<HTMLAnchorElement>('a')
    expect(link?.textContent?.trim()).toBe('工信部备案测试')
    expect(link?.href).toBe('https://beian.miit.gov.cn/')
    app.unmount()
  })

  it('hides the link when runtime configuration disables it', async () => {
    window.__APP_CONFIG__ = {
      ICP_FOOTER_VISIBLE: 'false',
      ICP_TEXT: '工信部备案测试',
    }
    const { default: IcpFooter } = await import('./IcpFooter.vue')
    const host = document.createElement('div')
    document.body.append(host)
    const app = createApp(IcpFooter)
    app.mount(host)
    expect(host.querySelector('a')).toBeNull()
    app.unmount()
  })
})
