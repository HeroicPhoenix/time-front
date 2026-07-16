<script setup lang="ts">
import { ICP_FOOTER_VISIBLE, ICP_TEXT, ICP_URL } from '../config/runtime'
</script>

<template>
  <footer class="app-footer">
    <span>让每一刻，都清晰可见</span>
    <a
      v-if="ICP_FOOTER_VISIBLE && ICP_TEXT"
      :href="ICP_URL"
      target="_blank"
      rel="noopener noreferrer"
    >
      {{ ICP_TEXT }}
    </a>
  </footer>
</template>
