declare global {
  interface Window {
    __APP_CONFIG__?: {
      ICP_FOOTER_VISIBLE?: boolean | string
      ICP_TEXT?: string
      ICP_URL?: string
    }
  }
}

const config = window.__APP_CONFIG__ ?? {}

function parseBoolean(value: boolean | string | undefined, fallback: boolean): boolean {
  if (typeof value === 'boolean') return value
  if (typeof value !== 'string') return fallback
  return ['1', 'true', 'yes', 'on'].includes(value.trim().toLowerCase())
}

export const ICP_FOOTER_VISIBLE = parseBoolean(config.ICP_FOOTER_VISIBLE, true)
export const ICP_TEXT = config.ICP_TEXT?.trim() ?? ''
export const ICP_URL = config.ICP_URL?.trim() || 'https://beian.miit.gov.cn/'
