import { computed, onBeforeUnmount, ref } from 'vue'
import { appState } from './usePersistentState'
import { formatClock } from '../utils/time'

export function useClock() {
  const now = ref(new Date())
  const timer = window.setInterval(() => (now.value = new Date()), 250)
  onBeforeUnmount(() => window.clearInterval(timer))

  return {
    now,
    formatted: computed(() => formatClock(now.value, appState.clock)),
    preferences: appState.clock,
  }
}
