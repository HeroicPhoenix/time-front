import { onBeforeUnmount, ref } from 'vue'

export function useAlarmSound() {
  const isSounding = ref(false)
  let context: AudioContext | null = null
  let interval: number | null = null

  const beep = () => {
    if (!context) return
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(660, context.currentTime)
    gain.gain.setValueAtTime(0.0001, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.18, context.currentTime + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.35)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.36)
  }

  const unlock = async () => {
    context ??= new AudioContext()
    if (context.state === 'suspended') await context.resume()
  }

  const start = async () => {
    await unlock()
    if (isSounding.value) return
    isSounding.value = true
    beep()
    interval = window.setInterval(beep, 900)
  }

  const stop = () => {
    isSounding.value = false
    if (interval !== null) window.clearInterval(interval)
    interval = null
  }

  onBeforeUnmount(() => {
    stop()
    void context?.close()
  })

  return { isSounding, unlock, start, stop }
}
