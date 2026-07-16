<script setup lang="ts">
defineProps<{ active: boolean }>()
defineEmits<{ toggle: [] }>()
</script>

<template>
  <button class="icon-button" type="button" :aria-label="active ? '退出全屏' : '进入全屏'" @click="$emit('toggle')">
    <svg v-if="!active" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" />
    </svg>
    <svg v-else viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5" />
    </svg>
    <span>{{ active ? '退出全屏' : '全屏显示' }}</span>
  </button>
</template>
