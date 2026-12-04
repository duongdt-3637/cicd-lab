// Bộ lọc của 1 bảng QA: Status / Loại kiểm tra / Kiểm tra trên / Tìm kiếm.
// Nhớ lựa chọn theo từng tab + ngôn ngữ bằng localStorage (lỗi storage → bỏ qua, trang vẫn chạy).
import { computed, ref, watch } from 'vue'

export function useQaFilters(doc, lang) {
  const status = ref('')
  const type = ref('')
  const where = ref('')
  const query = ref('')

  // Status: trong rows lưu mã (OK / NG / Pending / TODO), nhãn hiển thị lấy từ doc.statuses theo ngôn ngữ
  const statusName = computed(() => Object.fromEntries(doc.value.statuses.map((s) => [s.code, s.name])))
  const statusCodes = computed(() => doc.value.statuses.map((s) => s.code))
  const types = computed(() => [...new Set(doc.value.rows.map((r) => r.type))])
  const wheres = computed(() => [...new Set(doc.value.rows.flatMap((r) => r.where))])
  const storageKey = computed(() => `qa_${doc.value.docId}_${lang.value}`)

  function load() {
    let v = {}
    try {
      v = JSON.parse(localStorage.getItem(storageKey.value) || '{}')
    } catch {
      v = {}
    }
    status.value = statusCodes.value.includes(v.s) ? v.s : ''
    type.value = types.value.includes(v.t) ? v.t : ''
    where.value = wheres.value.includes(v.w) ? v.w : ''
    query.value = ''
  }
  function save() {
    try {
      localStorage.setItem(storageKey.value, JSON.stringify({ s: status.value, t: type.value, w: where.value }))
    } catch {
      // trình duyệt chặn storage (vd mở file export) → bỏ qua
    }
  }
  watch(storageKey, load, { immediate: true })
  watch([status, type, where], save)

  function reset() {
    status.value = ''
    type.value = ''
    where.value = ''
    query.value = ''
  }
  function toggleStatus(code) {
    status.value = status.value === code ? '' : code
  }

  // Số lượng theo Status: tính trên Loại kiểm tra + Kiểm tra trên đang chọn (không tính Status)
  const summary = computed(() => {
    const base = doc.value.rows.filter(
      (r) => (!type.value || r.type === type.value) && (!where.value || r.where.includes(where.value)),
    )
    return doc.value.statuses.map((s) => ({ ...s, count: base.filter((r) => r.status === s.code).length }))
  })

  const rows = computed(() => {
    const q = query.value.trim().toLowerCase()
    return doc.value.rows.filter(
      (r) =>
        (!status.value || r.status === status.value) &&
        (!type.value || r.type === type.value) &&
        (!where.value || r.where.includes(where.value)) &&
        (!q || [...Object.values(r), statusName.value[r.status]].flat().join(' ').toLowerCase().includes(q)),
    )
  })

  return { status, type, where, query, statusName, types, wheres, summary, rows, reset, toggleStatus }
}
