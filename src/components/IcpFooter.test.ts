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

  async function mountFooter() {
    const { default: IcpFooter } = await import('./IcpFooter.vue')
    const host = document.createElement('div')
    document.body.append(host)
    const app = createApp(IcpFooter)
    app.mount(host)
    return { host, app }
  }

  it('renders both registrations and a bundled badge in the PSB link', async () => {
    window.__APP_CONFIG__ = {
      ICP_TEXT: '工信部备案测试',
      PSB_TEXT: '公安备案测试',
    }
    const { host, app } = await mountFooter()
    const links = host.querySelectorAll('a')
    expect(links).toHaveLength(2)
    expect(links[0]?.textContent?.trim()).toBe('工信部备案测试')
    expect(links[1]?.textContent?.trim()).toBe('公安备案测试')
    expect(links[1]?.href).toBe('https://beian.mps.gov.cn/#/query/webSearch')
    expect(links[1]?.target).toBe('_blank')
    expect(links[1]?.rel).toBe('noopener noreferrer')
    expect(links[0]?.querySelector('img')).toBeNull()
    expect(links[1]?.querySelector('img')?.getAttribute('src')).toContain('psb-badge.png')
    app.unmount()
  })

  it.each([false, 'false', '0', 'off'])('hides the PSB badge and text when disabled with %s', async (visible) => {
    window.__APP_CONFIG__ = { ICP_TEXT: '工信部备案测试', PSB_TEXT: '公安备案测试', PSB_FOOTER_VISIBLE: visible }
    const { host, app } = await mountFooter()
    expect(host.querySelectorAll('a')).toHaveLength(1)
    expect(host.textContent).toContain('工信部备案测试')
    expect(host.textContent).not.toContain('公安备案测试')
    expect(host.querySelector('img')).toBeNull()
    app.unmount()
  })

  it.each([undefined, '', '   '])('hides PSB without a registration number (%s)', async (text) => {
    window.__APP_CONFIG__ = { PSB_TEXT: text }
    const { host, app } = await mountFooter()
    expect(host.querySelector('a')).toBeNull()
    expect(host.querySelector('img')).toBeNull()
    expect(host.textContent).toContain('让每一刻，都清晰可见')
    app.unmount()
  })

  it('supports PSB alone, a custom query link and plain text rendering', async () => {
    const text = '<img src=x onerror=alert(1)>公安备案测试'
    window.__APP_CONFIG__ = {
      ICP_TEXT: '隐藏的工信部备案', ICP_FOOTER_VISIBLE: false,
      PSB_FOOTER_VISIBLE: 'true', PSB_TEXT: ` ${text} `,
      PSB_URL: 'https://beian.mps.gov.cn/#/query/webSearch?code=test',
    }
    const { host, app } = await mountFooter()
    expect(host.querySelectorAll('a')).toHaveLength(1)
    expect(host.querySelector('a')?.textContent?.trim()).toBe(text)
    expect(host.querySelector('a')?.href).toBe('https://beian.mps.gov.cn/#/query/webSearch?code=test')
    expect(host.querySelectorAll('img')).toHaveLength(1)
    app.unmount()
  })

  it.each(['javascript:alert(1)', 'https://user:password@example.com/', 'invalid', 'http://example.com/'])('falls back to the official PSB query for an invalid URL (%s)', async (url) => {
    window.__APP_CONFIG__ = { PSB_TEXT: '公安备案测试', PSB_URL: url }
    const { host, app } = await mountFooter()
    expect(host.querySelector('a')?.href).toBe('https://beian.mps.gov.cn/#/query/webSearch')
    app.unmount()
  })
})
