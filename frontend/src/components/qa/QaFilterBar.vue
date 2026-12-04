<script setup>
// Thanh lọc: Status / Loại kiểm tra / Kiểm tra trên / Tìm kiếm + nút Xóa bộ lọc + số dòng.
// Chỉ hiển thị – trạng thái lọc nằm ở composables/useQaFilters.js (truyền vào bằng v-model)
import { t } from '../../i18n.js'

const props = defineProps({
  statuses: { type: Array, required: true }, // [{ code, name }]
  types: { type: Array, required: true },
  wheres: { type: Array, required: true },
  shown: { type: Number, required: true },
  total: { type: Number, required: true },
  lang: { type: String, required: true },
})
const status = defineModel('status', { type: String, default: '' })
const type = defineModel('type', { type: String, default: '' })
const where = defineModel('where', { type: String, default: '' })
const query = defineModel('query', { type: String, default: '' })
const emit = defineEmits(['reset'])
const tr = (key, ...args) => t(props.lang, key, ...args)
</script>

<template>
  <div class="filters">
    <div class="field">
      <label for="f-status">{{ tr('status') }}</label>
      <select id="f-status" v-model="status">
        <option value="">{{ tr('all') }}</option>
        <option v-for="s in statuses" :key="s.code" :value="s.code">{{ s.name }}</option>
      </select>
    </div>
    <div class="field">
      <label for="f-type">{{ tr('type') }}</label>
      <select id="f-type" v-model="type">
        <option value="">{{ tr('all') }}</option>
        <option v-for="x in types" :key="x" :value="x">{{ x }}</option>
      </select>
    </div>
    <div class="field">
      <label for="f-where">{{ tr('where') }}</label>
      <select id="f-where" v-model="where">
        <option value="">{{ tr('all') }}</option>
        <option v-for="w in wheres" :key="w" :value="w">{{ w }}</option>
      </select>
    </div>
    <div class="field">
      <label for="f-q">{{ tr('search') }}</label>
      <input id="f-q" v-model="query" type="search" :placeholder="tr('searchPlaceholder')" />
    </div>
    <button class="reset" type="button" @click="emit('reset')">{{ tr('reset') }}</button>
    <span class="count">{{ tr('count', shown, total) }}</span>
  </div>
</template>

<style scoped>
.filters { display: flex; flex-wrap: wrap; gap: 12px 20px; align-items: end; }
.field { display: grid; gap: 4px; min-width: 0; }
.field label { font-size: 12px; color: var(--muted); font-weight: 500; letter-spacing: .02em; }
select, input[type="search"] {
  font: inherit; color: var(--fg); background: var(--surface);
  border: 1px solid var(--line); border-radius: 6px; padding: 7px 10px; min-width: 0;
}
input[type="search"] { width: min(320px, 100%); }
.reset { font: inherit; background: none; border: 0; color: var(--accent); cursor: pointer; padding: 7px 4px; text-decoration: underline; }
.count { color: var(--muted); font-size: 13px; font-variant-numeric: tabular-nums; margin-left: auto; }
</style>
