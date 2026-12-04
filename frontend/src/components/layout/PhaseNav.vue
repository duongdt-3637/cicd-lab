<script setup>
// Thẻ chọn Phase (Phase01 / Phase02 …). Danh sách Phase lấy từ tabs.<lang>.json
import { t } from '../../i18n.js'

defineProps({
  phases: { type: Array, required: true },
  currentId: { type: String, required: true },
  lang: { type: String, required: true },
})
const emit = defineEmits(['select'])
</script>

<template>
  <nav class="phase-nav" :aria-label="t(lang, 'phaseNav')">
    <button
      v-for="p in phases"
      :key="p.id"
      type="button"
      :aria-pressed="p.id === currentId"
      @click="emit('select', p)"
    >
      <small>{{ p.label }}</small><span>{{ p.name }}</span>
    </button>
  </nav>
</template>

<style scoped>
.phase-nav { display: flex; flex-wrap: wrap; gap: 10px; }
.phase-nav button {
  font: inherit; color: var(--fg); text-align: left; cursor: pointer;
  background: var(--surface); border: 1px solid var(--line); border-radius: 8px;
  padding: 10px 16px; display: grid; gap: 1px; flex: 1 1 220px; max-width: 340px; min-width: 0;
}
.phase-nav button small { font-size: 11px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
.phase-nav button span { font-size: 15px; font-weight: 700; }
.phase-nav button em { font-style: normal; font-size: 12px; color: var(--muted); }
.phase-nav button:hover { border-color: var(--accent); }
.phase-nav button[aria-pressed="true"] { background: var(--accent-soft); border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); }
.phase-nav button[aria-pressed="true"] small { color: var(--accent); }
</style>
