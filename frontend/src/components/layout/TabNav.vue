<script setup>
// Thanh tab của Phase đang chọn (FN-001, FN-002 / API List …)
import { t } from '../../i18n.js'

defineProps({
  tabs: { type: Array, required: true },
  currentTab: { type: String, required: true },
  lang: { type: String, required: true },
})
const emit = defineEmits(['select'])
</script>

<template>
  <nav class="tabs" role="tablist" :aria-label="t(lang, 'tabNav')">
    <button
      v-for="tab in tabs"
      :key="tab.docId"
      type="button"
      role="tab"
      :aria-selected="tab.docId === currentTab"
      @click="emit('select', tab.docId)"
    >
      <b v-if="tab.code">{{ tab.code }}</b>{{ tab.label }}
    </button>
  </nav>
</template>

<style scoped>
.tabs { display: flex; flex-wrap: wrap; gap: 0; border-bottom: 1px solid var(--line); margin-top: -8px; }
.tabs button {
  font: inherit; font-family: var(--font-body); color: var(--muted); background: none; border: 0; cursor: pointer;
  padding: 10px 18px; margin-bottom: -1px; border-bottom: 3px solid transparent;
}
.tabs button b { font-family: var(--font-mono); font-weight: 500; margin-right: 6px; }
.tabs button[aria-selected="true"] { color: var(--fg); font-weight: 600; border-bottom-color: var(--accent); }
.tabs button[aria-selected="true"] b { color: var(--accent); }
</style>
