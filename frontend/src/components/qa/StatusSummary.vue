<script setup>
// 4 thẻ đếm số dòng theo Status. Bấm thẻ = lọc nhanh theo Status đó, bấm lại = bỏ lọc
import { t } from '../../i18n.js'

defineProps({
  items: { type: Array, required: true }, // [{ code, name, desc, count }]
  selected: { type: String, default: '' },
  lang: { type: String, required: true },
})
const emit = defineEmits(['toggle'])
</script>

<template>
  <div class="summary" role="group" :aria-label="t(lang, 'summary')">
    <button
      v-for="s in items"
      :key="s.code"
      type="button"
      class="stat"
      :aria-pressed="selected === s.code"
      @click="emit('toggle', s.code)"
    >
      <span :class="`dot dot-${s.code}`"></span><b>{{ s.count }}</b><span>{{ s.name }}</span><small>{{ s.desc }}</small>
    </button>
  </div>
</template>

<style scoped>
.summary { display: flex; flex-wrap: wrap; gap: 10px; }
.stat {
  display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; row-gap: 2px;
  padding: 8px 14px; border-radius: 6px; border: 1px solid var(--line); background: var(--surface);
  font-variant-numeric: tabular-nums; cursor: pointer; font: inherit; color: inherit; text-align: left; max-width: 300px;
}
.stat b { font-size: 20px; }
.stat[aria-pressed="true"] { border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); }
.stat small { flex-basis: 100%; color: var(--muted); font-size: 12px; line-height: 1.4; }
.dot { width: 8px; height: 8px; border-radius: 50%; align-self: center; }
.dot-OK { background: var(--ok); }
.dot-NG { background: var(--ng); }
.dot-Pending { background: var(--pend); }
.dot-TODO { background: var(--todo); }
</style>
