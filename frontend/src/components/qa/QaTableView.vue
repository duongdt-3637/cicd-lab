<script setup>
// 1 tab type "qa": ghép tiêu đề + InfoTable + StatusSummary + QaFilterBar + QaTable + chú thích.
// Logic lọc nằm ở composables/useQaFilters.js
import { toRef } from 'vue'
import { useQaFilters } from '../../composables/useQaFilters.js'
import { t } from '../../i18n.js'
import InfoTable from './InfoTable.vue'
import QaFilterBar from './QaFilterBar.vue'
import QaTable from './QaTable.vue'
import StatusSummary from './StatusSummary.vue'

const props = defineProps({
  doc: { type: Object, required: true },
  lang: { type: String, default: 'vi' },
  showReview: { type: Boolean, default: true }, // bản tiếng Nhật (báo cáo khách hàng) ẩn cột Review
})
const emit = defineEmits(['open-req'])
const { status, type, where, query, statusName, types, wheres, summary, rows, reset, toggleStatus } = useQaFilters(
  toRef(props, 'doc'),
  toRef(props, 'lang'),
)
</script>

<template>
  <header>
    <h1>{{ doc.title }}</h1>
    <InfoTable :items="doc.info" />
  </header>

  <StatusSummary :items="summary" :selected="status" :lang="lang" @toggle="toggleStatus" />

  <QaFilterBar
    v-model:status="status"
    v-model:type="type"
    v-model:where="where"
    v-model:query="query"
    :statuses="doc.statuses"
    :types="types"
    :wheres="wheres"
    :shown="rows.length"
    :total="doc.rows.length"
    :lang="lang"
    @reset="reset"
  />

  <p v-if="showReview" class="rv-help" v-html="t(lang, 'reviewLocked')"></p>

  <QaTable :rows="rows" :status-name="statusName" :lang="lang" :show-review="showReview" @open-req="emit('open-req', $event)" />
</template>

<style scoped>
.rv-help { color: var(--muted); font-size: 12.5px; max-width: 110ch; margin: 0; }
footer { color: var(--muted); font-size: 12px; }
</style>
