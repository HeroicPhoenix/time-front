<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { AppTheme } from '../types'

defineProps<{ modelValue: AppTheme }>()
const emit = defineEmits<{ 'update:modelValue': [theme: AppTheme] }>()

const open = ref(false)
const root = ref<HTMLElement | null>(null)
const themes: Array<{ id: AppTheme; name: string; colors: [string, string] }> = [
  { id: 'ocean', name: '深海蓝', colors: ['#70b9ff', '#174d9c'] },
  { id: 'violet', name: '暮光紫', colors: ['#c19cff', '#5b38ad'] },
  { id: 'emerald', name: '翡翠绿', colors: ['#6ee7c1', '#14735e'] },
  { id: 'sunset', name: '暖霞橙', colors: ['#ffbc88', '#b64c55'] },
  { id: 'graphite', name: '曜石灰', colors: ['#cbd5e1', '#475569'] },
]

const selectTheme = (theme: AppTheme) => {
  emit('update:modelValue', theme)
  open.value = false
}

const handlePointer = (event: PointerEvent) => {
  if (!root.value?.contains(event.target as Node)) open.value = false
}
const handleKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') open.value = false
}

onMounted(() => {
  document.addEventListener('pointerdown', handlePointer)
  document.addEventListener('keydown', handleKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handlePointer)
  document.removeEventListener('keydown', handleKey)
})
</script>

<template>
  <div ref="root" class="theme-picker">
    <button
      class="theme-trigger"
      type="button"
      aria-label="选择颜色主题"
      aria-haspopup="true"
      :aria-expanded="open"
      @click="open = !open"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3a9 9 0 1 0 0 18h1.2a1.8 1.8 0 0 0 .3-3.6 1.5 1.5 0 0 1 .3-3h1.7A5.5 5.5 0 0 0 21 8.9C21 5.5 17 3 12 3Z" />
        <circle cx="7.5" cy="10" r="1" /><circle cx="10" cy="6.8" r="1" /><circle cx="14.2" cy="6.8" r="1" /><circle cx="17" cy="9.8" r="1" />
      </svg>
      <span class="theme-current" aria-hidden="true"></span>
    </button>

    <Transition name="theme-menu">
      <div v-if="open" class="theme-menu glass-panel" role="menu" aria-label="颜色主题">
        <div class="theme-menu-heading">
          <strong>选择主题</strong>
          <span>自动保存</span>
        </div>
        <button
          v-for="theme in themes"
          :key="theme.id"
          class="theme-option"
          :class="{ active: modelValue === theme.id }"
          type="button"
          role="menuitemradio"
          :aria-checked="modelValue === theme.id"
          @click="selectTheme(theme.id)"
        >
          <span class="theme-swatch" :style="{ '--swatch-one': theme.colors[0], '--swatch-two': theme.colors[1] }"></span>
          <span>{{ theme.name }}</span>
          <svg v-if="modelValue === theme.id" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 10 3 3 7-7" /></svg>
        </button>
      </div>
    </Transition>
  </div>
</template>
