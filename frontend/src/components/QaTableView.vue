<script setup>
// Bảng QA của 1 tab (type: "qa"): bảng thông tin, tóm tắt Status, bộ lọc, bảng, chú thích.
// Cột Review chỉ hiển thị (khoá) – Sprint 2 mới lưu được. Bản tiếng Nhật (showReview=false) ẩn hẳn cột Review.
import { computed, ref, watch } from 'vue'
import { t } from '../i18n.js'

const props = defineProps({
  doc: { type: Object, required: true },
  lang: { type: String, default: 'vi' },
  showReview: { type: Boolean, default: true },
})

const tr = (key, ...args) => t(props.lang, key, ...args)

// Escape trước, rồi mới đổi `code` / **bold** → HTML (chữ trong JSON không thể chèn thẻ lạ)
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const fmt = (s) =>
  esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
const tagCls = (w) => (/^(CSV|Input|TESAC)/.test(w) ? ' tag-csv' : '')

// Status: trong rows lưu mã (OK / NG / Pending / TODO), nhãn hiển thị lấy từ doc.statuses theo ngôn ngữ
const statusName = computed(() => Object.fromEntries(props.doc.statuses.map((s) => [s.code, s.name])))

// ---------- Bộ lọc (nhớ theo từng tab + ngôn ngữ bằng localStorage) ----------
const fStatus = ref('')
const fType = ref('')
const fWhere = ref('')
const fQ = ref('')

const statusCodes = computed(() => props.doc.statuses.map((s) => s.code))
const types = computed(() => [...new Set(props.doc.rows.map((r) => r.type))])
const wheres = computed(() => [...new Set(props.doc.rows.flatMap((r) => r.where))])
const storageKey = computed(() => `qa_${props.doc.docId}_${props.lang}`)

function loadFilters() {
  let v = {}
  try {
    v = JSON.parse(localStorage.getItem(storageKey.value) || '{}')
  } catch {
    v = {}
  }
  fStatus.value = statusCodes.value.includes(v.s) ? v.s : ''
  fType.value = types.value.includes(v.t) ? v.t : ''
  fWhere.value = wheres.value.includes(v.w) ? v.w : ''
  fQ.value = ''
}
function saveFilters() {
  try {
    localStorage.setItem(storageKey.value, JSON.stringify({ s: fStatus.value, t: fType.value, w: fWhere.value }))
  } catch {
    // trình duyệt chặn storage (vd mở file export) → bỏ qua, trang vẫn chạy
  }
}
watch(storageKey, loadFilters, { immediate: true })
watch([fStatus, fType, fWhere], saveFilters)

function resetFilters() {
  fStatus.value = ''
  fType.value = ''
  fWhere.value = ''
  fQ.value = ''
}
function toggleStatus(code) {
  fStatus.value = fStatus.value === code ? '' : code
}

// Số lượng theo Status: tính trên Loại kiểm tra + Kiểm tra trên đang chọn
const summary = computed(() => {
  const base = props.doc.rows.filter(
    (r) => (!fType.value || r.type === fType.value) && (!fWhere.value || r.where.includes(fWhere.value)),
  )
  return props.doc.statuses.map((s) => ({ ...s, count: base.filter((r) => r.status === s.code).length }))
})

const rows = computed(() => {
  const q = fQ.value.trim().toLowerCase()
  return props.doc.rows.filter(
    (r) =>
      (!fStatus.value || r.status === fStatus.value) &&
      (!fType.value || r.type === fType.value) &&
      (!fWhere.value || r.where.includes(fWhere.value)) &&
      (!q || [...Object.values(r), statusName.value[r.status]].flat().join(' ').toLowerCase().includes(q)),
  )
})
</script>

<template>
  <header>
    <h1>{{ doc.title }}</h1>
    <div class="info-box">
      <table class="info">
        <tbody>
          <tr v-for="item in doc.info" :key="item.label">
            <th scope="row">{{ item.label }}</th>
            <!-- html lấy từ JSON trong git (không phải do người dùng nhập) -->
            <td v-html="item.html"></td>
          </tr>
        </tbody>
      </table>
    </div>
  </header>

  <div class="summary" role="group" :aria-label="tr('summary')">
    <button
      v-for="s in summary"
      :key="s.code"
      type="button"
      class="stat"
      :aria-pressed="fStatus === s.code"
      @click="toggleStatus(s.code)"
    >
      <span :class="`dot s-${s.code}`"></span><b>{{ s.count }}</b><span>{{ s.name }}</span><small>{{ s.desc }}</small>
    </button>
  </div>

  <div class="filters">
    <div class="field">
      <label for="f-status">{{ tr('status') }}</label>
      <select id="f-status" v-model="fStatus">
        <option value="">{{ tr('all') }}</option>
        <option v-for="s in doc.statuses" :key="s.code" :value="s.code">{{ s.name }}</option>
      </select>
    </div>
    <div class="field">
      <label for="f-type">{{ tr('type') }}</label>
      <select id="f-type" v-model="fType">
        <option value="">{{ tr('all') }}</option>
        <option v-for="x in types" :key="x" :value="x">{{ x }}</option>
      </select>
    </div>
    <div class="field">
      <label for="f-where">{{ tr('where') }}</label>
      <select id="f-where" v-model="fWhere">
        <option value="">{{ tr('all') }}</option>
        <option v-for="w in wheres" :key="w" :value="w">{{ w }}</option>
      </select>
    </div>
    <div class="field">
      <label for="f-q">{{ tr('search') }}</label>
      <input id="f-q" v-model="fQ" type="search" :placeholder="tr('searchPlaceholder')" />
    </div>
    <button class="reset" type="button" @click="resetFilters">{{ tr('reset') }}</button>
    <span class="count">{{ tr('count', rows.length, doc.rows.length) }}</span>
  </div>

  <div v-if="showReview" class="review-bar">
    <p class="rv-help" v-html="tr('reviewLocked')"></p>
  </div>

  <div class="table-box">
    <table :class="{ 'no-review': !showReview }">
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
          <td class="where">
            <span v-for="w in r.where" :key="w" :class="`tag${tagCls(w)}`">{{ w }}</span>
          </td>
          <td class="act" v-html="fmt(r.actual)"></td>
          <td>
            <span :class="`pill s-${r.status}`">{{ statusName[r.status] }}</span>
          </td>
          <td class="src" v-html="fmt(r.source)"></td>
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

  <footer v-if="doc.footerHtml" v-html="doc.footerHtml"></footer>
</template>
