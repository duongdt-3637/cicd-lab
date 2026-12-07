<script setup>
// Bảng QA (các dòng đã lọc). Cột Nguồn có nhãn ID yêu cầu → emit open-req. Cột Review: hiện khi showReview (bản tiếng Việt), hiện đang khoá – Sprint 2 mới lưu được
import { t } from '../../i18n.js'
import { fmt } from '../../utils/format.js'
import StatusPill from '../common/StatusPill.vue'
import WhereTag from '../common/WhereTag.vue'
import ReqLinks from './ReqLinks.vue'

const props = defineProps({
  rows: { type: Array, required: true },
  statusName: { type: Object, required: true }, // { OK: 'OK', TODO: 'Chưa kiểm tra', … }
  lang: { type: String, required: true },
  showReview: { type: Boolean, default: true },
})
const emit = defineEmits(['open-req'])
const tr = (key, ...args) => t(props.lang, key, ...args)
</script>

<template>
  <div class="table-box">
    <table :class="showReview ? 'with-review' : 'no-review'">
      <thead>
        <tr>
          <th>{{ tr('colNo') }}</th>
          <th>{{ tr('type') }}</th>
          <th>{{ tr('colCheck') }}</th>
          <th>{{ tr('colExpected') }}</th>
          <th>{{ tr('where') }}</th>
          <th>{{ tr('colActual') }}</th>
          <th>{{ tr('status') }}</th>
          <th>{{ tr('colSource') }}</th>
          <th>{{ tr('colMemo') }}</th>
          <template v-if="showReview">
            <th class="rv-col">{{ tr('colReview') }}<small v-html="tr('colReviewSub')"></small></th>
            <th class="rv-col">{{ tr('colReviewMemo') }}<small>{{ tr('colReviewMemoSub') }}</small></th>
          </template>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in rows" :key="r.no" :class="`row-${r.status}`">
          <td class="no">{{ r.no }}</td>
          <td class="type">{{ r.type }}</td>
          <td class="chk" v-html="fmt(r.check)"></td>
          <td class="exp" v-html="fmt(r.expected)"></td>
          <td class="where"><WhereTag v-for="w in r.where" :key="w" :value="w" /></td>
          <td class="act" v-html="fmt(r.actual)"></td>
          <td><StatusPill :code="r.status" :label="statusName[r.status]" /></td>
          <td class="src">
            <span v-html="fmt(r.source)"></span>
            <ReqLinks :ids="r.reqIds" :lang="lang" @open="emit('open-req', $event)" />
          </td>
          <td class="memo" v-html="fmt(r.memo)"></td>
          <template v-if="showReview">
            <td class="rv"><input type="checkbox" disabled :aria-label="`${tr('colReview')} ${r.no}`" /></td>
            <td class="rvmemo">
              <textarea
                disabled
                :aria-label="`${tr('colReviewMemo')} ${r.no}`"
                :placeholder="tr('reviewMemoPlaceholder')"
              ></textarea>
            </td>
          </template>
        </tr>
        <tr v-if="!rows.length">
          <td :colspan="showReview ? 11 : 9" class="empty">{{ tr('empty') }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
table.with-review { min-width: 1680px; }
table.no-review { min-width: 1260px; }
td.no { font-family: var(--font-mono); font-size: 12px; white-space: nowrap; color: var(--muted); }
td.type { white-space: nowrap; font-size: 13px; }
td.chk { font-weight: 600; min-width: 140px; }
td.exp, td.act { min-width: 220px; }
td.where { min-width: 130px; }
td.src { font-family: var(--font-jp); font-size: 12px; color: var(--muted); min-width: 120px; }
td.memo { min-width: 220px; font-size: 13px; }
td.memo:empty::before { content: "–"; color: var(--muted); }
tr.row-NG td.no { box-shadow: inset 3px 0 0 var(--ng); }
tr.row-Pending td.no { box-shadow: inset 3px 0 0 var(--pend); }
.empty { padding: 28px; text-align: center; color: var(--muted); }

/* Cột Review */
th.rv-col { background: var(--accent-soft); color: var(--accent); white-space: normal; min-width: 180px; }
th.rv-col small { display: block; margin-top: 2px; font-weight: 400; font-size: 11px; letter-spacing: 0; color: var(--muted); line-height: 1.35; }
td.rv, td.rvmemo { background: color-mix(in srgb, var(--accent-soft) 45%, transparent); }
td.rv { text-align: center; min-width: 96px; }
td.rv input { width: 18px; height: 18px; accent-color: var(--ok); }
td.rvmemo { min-width: 240px; }
td.rvmemo textarea {
  width: 100%; min-height: 52px; resize: vertical; font: inherit; font-size: 13px; color: var(--fg);
  background: var(--surface); border: 1px solid var(--line); border-radius: 5px; padding: 5px 7px;
}
input:disabled, textarea:disabled { opacity: .55; cursor: not-allowed; }
</style>
