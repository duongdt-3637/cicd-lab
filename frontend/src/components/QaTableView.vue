<script setup>
// Bảng QA của 1 tab (type: "qa"): bảng thông tin, tóm tắt Status, bộ lọc, bảng, chú thích.
// Cột Review chỉ hiển thị (khoá) – Sprint 2 mới lưu được.
import { computed, ref, watch } from 'vue'

const props = defineProps({ doc: { type: Object, required: true } })

const TODO = 'Chưa kiểm tra'

// Escape trước, rồi mới đổi `code` / **bold** → HTML (chữ trong JSON không thể chèn thẻ lạ)
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const fmt = (s) =>
  esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
const cls = (s) => (s === TODO ? 'todo' : s)
const tagCls = (w) => (/^(CSV|Input|TESAC)/.test(w) ? ' tag-csv' : '')

// ---------- Bộ lọc (nhớ theo từng tab bằng localStorage) ----------
const fStatus = ref('')
const fType = ref('')
const fWhere = ref('')
const fQ = ref('')

const statuses = computed(() => props.doc.statuses.map((s) => s.name))
const types = computed(() => [...new Set(props.doc.rows.map((r) => r.type))])
const wheres = computed(() => [...new Set(props.doc.rows.flatMap((r) => r.where))])
const storageKey = computed(() => `qa_${props.doc.docId}`)

function loadFilters() {
  let v = {}
  try {
    v = JSON.parse(localStorage.getItem(storageKey.value) || '{}')
  } catch {
    v = {}
  }
  fStatus.value = statuses.value.includes(v.s) ? v.s : ''
  fType.value = types.value.includes(v.t) ? v.t : ''
  fWhere.value = wheres.value.includes(v.w) ? v.w : ''
  fQ.value = ''
}
function saveFilters() {
  try {
    localStorage.setItem(storageKey.value, JSON.stringify({ s: fStatus.value, t: fType.value, w: fWhere.value }))
  } catch {
    // trình duyệt chặn storage → bỏ qua, trang vẫn chạy
  }
}
watch(() => props.doc.docId, loadFilters, { immediate: true })
watch([fStatus, fType, fWhere], saveFilters)

function resetFilters() {
  fStatus.value = ''
  fType.value = ''
  fWhere.value = ''
  fQ.value = ''
}
function toggleStatus(s) {
  fStatus.value = fStatus.value === s ? '' : s
}

// Số lượng theo Status: tính trên Loại kiểm tra + Kiểm tra trên đang chọn
const summary = computed(() => {
  const base = props.doc.rows.filter(
    (r) => (!fType.value || r.type === fType.value) && (!fWhere.value || r.where.includes(fWhere.value)),
  )
  return props.doc.statuses.map((s) => ({ ...s, count: base.filter((r) => r.status === s.name).length }))
})

const rows = computed(() => {
  const q = fQ.value.trim().toLowerCase()
  return props.doc.rows.filter(
    (r) =>
      (!fStatus.value || r.status === fStatus.value) &&
      (!fType.value || r.type === fType.value) &&
      (!fWhere.value || r.where.includes(fWhere.value)) &&
      (!q || Object.values(r).flat().join(' ').toLowerCase().includes(q)),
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

  <div class="summary" role="group" aria-label="Lọc nhanh theo Status">
    <button
      v-for="s in summary"
      :key="s.name"
      type="button"
      class="stat"
      :aria-pressed="fStatus === s.name"
      @click="toggleStatus(s.name)"
    >
      <span :class="`dot s-${cls(s.name)}`"></span><b>{{ s.count }}</b><span>{{ s.name }}</span
      ><small>{{ s.desc }}</small>
    </button>
  </div>

  <div class="filters">
    <div class="field">
      <label for="f-status">Status</label>
      <select id="f-status" v-model="fStatus">
        <option value="">Tất cả</option>
        <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
      </select>
    </div>
    <div class="field">
      <label for="f-type">Loại kiểm tra</label>
      <select id="f-type" v-model="fType">
        <option value="">Tất cả</option>
        <option v-for="t in types" :key="t" :value="t">{{ t }}</option>
      </select>
    </div>
    <div class="field">
      <label for="f-where">Kiểm tra trên</label>
      <select id="f-where" v-model="fWhere">
        <option value="">Tất cả</option>
        <option v-for="w in wheres" :key="w" :value="w">{{ w }}</option>
      </select>
    </div>
    <div class="field">
      <label for="f-q">Tìm kiếm</label>
      <input id="f-q" v-model="fQ" type="search" placeholder="NO, nội dung, nguồn…" />
    </div>
    <button class="reset" type="button" @click="resetFilters">Xóa bộ lọc</button>
    <span class="count">{{ rows.length }} / {{ doc.rows.length }} mục</span>
  </div>

  <div class="review-bar">
    <p class="rv-help">
      <b>Review xác nhận</b> / <b>Ghi chú review</b>: đang khoá, chức năng lưu sẽ có ở bản sau (Sprint 2).
    </p>
  </div>

  <div class="table-box">
    <table>
      <thead>
        <tr>
          <th>NO</th>
          <th>Loại kiểm tra</th>
          <th>Kiểm tra</th>
          <th>Mong muốn</th>
          <th>Kiểm tra trên</th>
          <th>Thực tế</th>
          <th>Status</th>
          <th>Nguồn tham khảo</th>
          <th>Memo</th>
          <th class="rv-col">Review xác nhận<small>Tick khi đã tự kiểm chứng<br />Thực tế + Status</small></th>
          <th class="rv-col">Ghi chú review<small>Kết quả kiểm chứng, điểm sai, cần sửa</small></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in rows" :key="r.no" :class="`row-${cls(r.status)}`">
          <td class="no">{{ r.no }}</td>
          <td class="type">{{ r.type }}</td>
          <td class="chk" v-html="fmt(r.check)"></td>
          <td class="exp" v-html="fmt(r.expected)"></td>
          <td class="where">
            <span v-for="w in r.where" :key="w" :class="`tag${tagCls(w)}`">{{ w }}</span>
          </td>
          <td class="act" v-html="fmt(r.actual)"></td>
          <td>
            <span :class="`pill s-${cls(r.status)}`">{{ r.status }}</span>
          </td>
          <td class="src" v-html="fmt(r.source)"></td>
          <td class="memo" v-html="fmt(r.memo)"></td>
          <td class="rv"><input type="checkbox" disabled :aria-label="`Review xác nhận ${r.no}`" /></td>
          <td class="rvmemo">
            <textarea disabled :aria-label="`Ghi chú review ${r.no}`" placeholder="Kết quả kiểm chứng…"></textarea>
          </td>
        </tr>
        <tr v-if="!rows.length">
          <td colspan="11" class="empty">Không có mục nào khớp bộ lọc. Bấm “Xóa bộ lọc” để xem toàn bộ.</td>
        </tr>
      </tbody>
    </table>
  </div>

  <footer v-if="doc.footerHtml" v-html="doc.footerHtml"></footer>
</template>
