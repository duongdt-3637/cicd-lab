<script setup>
// 1 tab type "req" (要件一覧): tiêu đề + InfoTable + StatusSummary + ReqFilterBar + ReqTable.
// Logic lọc ở composables/useReqFilters.js. focusId: ID yêu cầu được bấm từ tab QA
import { toRef, watch } from 'vue'
import { useReqFilters } from '../../composables/useReqFilters.js'
import InfoTable from '../qa/InfoTable.vue'
import StatusSummary from '../qa/StatusSummary.vue'
import ReqFilterBar from './ReqFilterBar.vue'
import ReqTable from './ReqTable.vue'

const props = defineProps({
  doc: { type: Object, required: true },
  lang: { type: String, default: 'vi' },
  focusId: { type: String, default: '' },
})
const emit = defineEmits(['focused'])
const { status, group, query, statusName, groupName, summary, rows, reset, toggleStatus, focus } = useReqFilters(
  toRef(props, 'doc'),
  toRef(props, 'lang'),
)

// Áp ID 1 lần rồi báo App xoá, để lần sau mở lại tab không bị lọc lại
watch(
  () => props.focusId,
  (id) => {
    if (!id) return
    focus(id)
    emit('focused')
  },
  { immediate: true },
)
</script>

<template>
  <header>
    <h1>{{ doc.title }}</h1>
    <InfoTable :items="doc.info" />
  </header>

  <StatusSummary :items="summary" :selected="status" :lang="lang" @toggle="toggleStatus" />

  <ReqFilterBar
    v-model:group="group"
    v-model:query="query"
    :groups="doc.groups"
    :shown="rows.length"
    :total="doc.rows.length"
    :lang="lang"
    @reset="reset"
  />

  <ReqTable :rows="rows" :status-name="statusName" :group-name="groupName" :lang="lang" />
</template>
