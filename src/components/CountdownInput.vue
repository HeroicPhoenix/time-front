<script setup lang="ts">
import type { CountdownInput } from '../types'

const props = defineProps<{ modelValue: CountdownInput; disabled?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [value: CountdownInput] }>()

const update = (field: keyof CountdownInput, event: Event) => {
  const value = Math.max(0, Math.floor(Number((event.target as HTMLInputElement).value) || 0))
  emit('update:modelValue', { ...props.modelValue, [field]: value })
}
</script>

<template>
  <div class="duration-input" aria-label="倒计时时长">
    <label>
      <input :value="modelValue.hours" type="number" min="0" max="99" inputmode="numeric" :disabled="disabled" aria-label="小时" @input="update('hours', $event)" />
      <span>小时</span>
    </label>
    <b aria-hidden="true">:</b>
    <label>
      <input :value="modelValue.minutes" type="number" min="0" max="59" inputmode="numeric" :disabled="disabled" aria-label="分钟" @input="update('minutes', $event)" />
      <span>分钟</span>
    </label>
    <b aria-hidden="true">:</b>
    <label>
      <input :value="modelValue.seconds" type="number" min="0" max="59" inputmode="numeric" :disabled="disabled" aria-label="秒" @input="update('seconds', $event)" />
      <span>秒</span>
    </label>
  </div>
</template>
