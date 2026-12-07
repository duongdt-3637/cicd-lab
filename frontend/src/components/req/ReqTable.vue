<script setup>
// Bảng yêu cầu (các dòng đã lọc), chèn 1 dòng tiêu đề mỗi khi sang Nhóm mới
import { computed } from 'vue'
import { t } from '../../i18n.js'
import { fmt } from '../../utils/format.js'
import StatusPill from '../common/StatusPill.vue'

const props = defineProps({
  rows: { type: Array, required: true },
  statusName: { type: Object, required: true },
  groupName: { type: Object, required: true },
  lang: { type: String, required: true },
})
const tr = (key, ...args) => t(props.lang, key, ...args)

// [{ group, rows: [...] }] theo thứ tự xuất hiện
const sections = computed(() => {
  const out = []
  for (const r of props.rows) {
    if (out.at(-1)?.group !== r.group) out.push({ group: r.group, rows: [] })
    out.at(-1).rows.push(r)
  }
  return out
})
</script>

<template>
  <div class="table-box">
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>{{ tr('colReq') }}</th>
          <th>{{ tr('colSource') }}</th>
          <th>FN</th>
          <th>{{ tr('colReqStatus') }}</th>
          <th>{{ tr('colCurrent') }}</th>
          <th>QA</th>
          <th>{{ tr('colTodo') }}</th>
        </tr>
      </thead>
      <tbody v-for="s in sections" :key="s.group">
        <tr class="grp">
          <td colspan="8">{{ groupName[s.group] }}</td>
        </tr>
        <tr v-for="r in s.rows" :key="r.id" :class="`row-${r.status}`">
          <td class="rid">{{ r.id }}</td>
          <td class="rq" v-html="fmt(r.requirement)"></td>
          <td class="rsrc">{{ r.source }}</td>
          <td class="fn">{{ r.fn }}</td>
          <td><StatusPill :code="r.status" :label="statusName[r.status]" /></td>
          <td class="rnow" v-html="fmt(r.current)"></td>
          <td class="rqa">{{ r.qa }}</td>
          <td class="rtodo" v-html="fmt(r.todo)"></td>
        </tr>
      </tbody>
      <tbody v-if="!rows.length">
        <tr>
          <td colspan="8" class="empty">{{ tr('reqEmpty') }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
table { min-width: 1500px; }
td.rid { font-family: var(--font-mono); font-size: 12px; white-space: nowrap; color: var(--muted); }
td.rq { font-weight: 600; min-width: 240px; }
td.rsrc { font-family: var(--font-jp); font-size: 12px; color: var(--muted); min-width: 130px; }
td.fn { white-space: nowrap; font-size: 13px; }
td.rnow { min-width: 260px; }
td.rqa { font-family: var(--font-mono); font-size: 12px; min-width: 110px; }
td.rtodo { min-width: 220px; font-size: 13px; }
td.rtodo:empty::before { content: "–"; color: var(--muted); }
tr.grp td { background: var(--bg); font-weight: 700; font-size: 13px; color: var(--accent); padding: 7px 10px; }
tr.row-NG td.rid { box-shadow: inset 3px 0 0 var(--ng); }
tr.row-Pending td.rid { box-shadow: inset 3px 0 0 var(--pend); }
.empty { padding: 28px; text-align: center; color: var(--muted); }
</style>
