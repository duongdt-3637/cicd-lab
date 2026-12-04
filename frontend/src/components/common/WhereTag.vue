<script setup>
// Nhãn "Kiểm tra trên" (Source code, CSV 12910 …). Nhãn file dữ liệu (CSV / Input / TESAC) có màu riêng
import { computed } from 'vue'

const props = defineProps({ value: { type: String, required: true } })
const isFile = computed(() => /^(CSV|Input|TESAC)/.test(props.value))
</script>

<template>
  <span :class="['tag', { 'tag-file': isFile }]">{{ value }}</span>
</template>

<style scoped>
.tag {
  display: inline-block; margin: 0 4px 4px 0; padding: 1px 7px; border-radius: 4px;
  font-size: 11.5px; white-space: nowrap; border: 1px solid var(--line); color: var(--muted); background: var(--bg);
}
.tag-file { font-family: var(--font-mono); color: var(--accent); background: var(--accent-soft); border-color: transparent; }
</style>
