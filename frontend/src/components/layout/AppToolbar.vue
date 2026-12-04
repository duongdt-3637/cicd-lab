<script setup>
// Góc trên bên phải: nút chuyển ngôn ngữ VI / 日本語 + nút export HTML (chỉ hiện khi showExport)
import { LANGS, t } from '../../i18n.js'

const props = defineProps({
  lang: { type: String, required: true },
  showExport: { type: Boolean, default: false },
  exporting: { type: Boolean, default: false },
  phaseLabel: { type: String, default: '' },
})
const emit = defineEmits(['switch-lang', 'export'])
const tr = (key, ...args) => t(props.lang, key, ...args)
</script>

<template>
  <div class="toolbar">
    <div class="lang-switch" role="group" :aria-label="tr('langSwitch')">
      <button
        v-for="l in LANGS"
        :key="l.code"
        type="button"
        :aria-pressed="l.code === lang"
        @click="emit('switch-lang', l.code)"
      >
        {{ l.label }}
      </button>
    </div>
    <button v-if="showExport" type="button" class="export" :disabled="exporting" @click="emit('export')">
      {{ tr('exportHtml') }}（{{ phaseLabel }}）
    </button>
  </div>
</template>

<style scoped>
.toolbar { display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: 10px; margin-bottom: -8px; }
.lang-switch { display: inline-flex; border: 1px solid var(--line); border-radius: 6px; overflow: hidden; background: var(--surface); }
.lang-switch button { font: inherit; font-size: 13px; color: var(--muted); background: none; border: 0; padding: 5px 12px; cursor: pointer; }
.lang-switch button + button { border-left: 1px solid var(--line); }
.lang-switch button[aria-pressed="true"] { color: var(--fg); font-weight: 600; background: var(--accent-soft); }
.export { font: inherit; font-size: 13px; font-weight: 600; color: #fff; background: var(--accent); border: 0; border-radius: 6px; padding: 6px 14px; cursor: pointer; }
.export:disabled { opacity: .6; cursor: wait; }
@media (prefers-color-scheme: dark) { .export { color: var(--bg); } }
</style>
