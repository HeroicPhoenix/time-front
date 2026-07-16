import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

interface WakeLockSentinelLike extends EventTarget {
  release(): Promise<void>
}

const fullscreenElement = ref<Element | null>(null)
const controlsVisible = ref(true)
const notice = ref('')

export function useFullscreen() {
  let hideTimer: number | null = null
  let wakeLock: WakeLockSentinelLike | null = null

  const clearHideTimer = () => {
    if (hideTimer !== null) window.clearTimeout(hideTimer)
    hideTimer = null
  }

  const releaseWakeLock = async () => {
    if (wakeLock) await wakeLock.release().catch(() => undefined)
    wakeLock = null
  }

  const requestWakeLock = async () => {
    const nav = navigator as Navigator & {
      wakeLock?: { request(type: 'screen'): Promise<WakeLockSentinelLike> }
    }
    if (!nav.wakeLock || document.visibilityState !== 'visible') return
    try {
      wakeLock = await nav.wakeLock.request('screen')
      wakeLock.addEventListener('release', () => (wakeLock = null), { once: true })
    } catch {
      // Wake Lock is an enhancement; the clock remains usable if denied.
    }
  }

  const revealControls = () => {
    controlsVisible.value = true
    clearHideTimer()
    if (fullscreenElement.value) {
      hideTimer = window.setTimeout(() => (controlsVisible.value = false), 2600)
    }
  }

  const syncFullscreen = async () => {
    fullscreenElement.value = document.fullscreenElement
    if (fullscreenElement.value) {
      revealControls()
      await requestWakeLock()
    } else {
      clearHideTimer()
      controlsVisible.value = true
      await releaseWakeLock()
    }
  }

  const toggle = async () => {
    notice.value = ''
    if (!document.fullscreenEnabled) {
      notice.value = '当前浏览器不支持网页全屏，请使用浏览器菜单进入全屏。'
      return
    }
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      notice.value = '未能进入全屏，请检查浏览器权限后重试。'
    }
  }

  const handleVisibility = () => {
    if (document.visibilityState === 'visible' && fullscreenElement.value) void requestWakeLock()
    else void releaseWakeLock()
  }

  onMounted(() => {
    fullscreenElement.value = document.fullscreenElement
    document.addEventListener('fullscreenchange', syncFullscreen)
    document.addEventListener('mousemove', revealControls)
    document.addEventListener('touchstart', revealControls, { passive: true })
    document.addEventListener('keydown', revealControls)
    document.addEventListener('visibilitychange', handleVisibility)
  })

  onBeforeUnmount(() => {
    clearHideTimer()
    document.removeEventListener('fullscreenchange', syncFullscreen)
    document.removeEventListener('mousemove', revealControls)
    document.removeEventListener('touchstart', revealControls)
    document.removeEventListener('keydown', revealControls)
    document.removeEventListener('visibilitychange', handleVisibility)
    void releaseWakeLock()
  })

  return {
    isFullscreen: computed(() => Boolean(fullscreenElement.value)),
    controlsVisible,
    notice,
    toggle,
    revealControls,
  }
}
