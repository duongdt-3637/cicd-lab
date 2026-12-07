<script setup>
// Thanh lọc của tab 要件一覧: Nhóm / Tìm kiếm + nút Xóa bộ lọc + số dòng.
// Trạng thái lọc bằng thẻ đếm (StatusSummary). Logic ở composables/useReqFilters.js
import { t } from '../../i18n.js'

const props = defineProps({
  groups: { type: Array, required: true }, // [{ id, name }]
  shown: { type: Number, required: true },
  total: { type: Number, required: true },
  lang: { type: String, required: true },
})
const group = defineModel('group', { type: String, default: '' })
const query = defineModel('query', { type: String, default: '' })
const emit = defineEmits(['reset'])
const tr = (key, ...args) => t(props.lang, key, ...args)
</script>

<template>
  <div class="filters">
    <div class="field">
      <label for="r-group">{{ tr('group') }}</label>
      <select id="r-group" v-model="group">
        <option value="">{{ tr('all') }}</option>
        <option v-for="g in groups" :key="g.id" :value="g.id">{{ g.name }}</option>
      </select>
    </div>
    <div class="field">
      <label for="r-q">{{ tr('search') }}</label>
      <input id="r-q" v-model="query" type="search" :placeholder="tr('reqSearchPlaceholder')" />
    </div>
    <button class="reset" type="button" @click="emit('reset')">{{ tr('reset') }}</button>
    <span class="count">{{ tr('reqCount', shown, total) }}</span>
  </div>
</template>

<style scoped>
.filters { display: flex; flex-wrap: wrap; gap: 12px 20px; align-items: end; }
.field { display: grid; gap: 4px; min-width: 0; }
.field label { font-size: 12px; color: var(--muted); font-weight: 500; letter-spacing: .02em; }
select, input[type="search"] {
  font: inherit; color: var(--fg); background: var(--surface);
  border: 1px solid var(--line); border-radius: 6px; padding: 7px 10px; min-width: 0; max-width: 100%;
}
input[type="search"] { width: min(320px, 100%); }
.reset { font: inherit; background: none; border: 0; color: var(--accent); cursor: pointer; padding: 7px 4px; text-decoration: underline; }
.count { color: var(--muted); font-size: 13px; font-variant-numeric: tabular-nums; margin-left: auto; }
</style>
