// Bộ lọc của tab 要件一覧: Trạng thái / Nhóm / Tìm kiếm.
// Giống useQaFilters: nhớ lựa chọn theo tab + ngôn ngữ bằng localStorage (lỗi storage → bỏ qua).
import { computed, ref, watch } from 'vue'

export function useReqFilters(doc, lang) {
  const status = ref('')
  const group = ref('')
  const query = ref('')

  const statusName = computed(() => Object.fromEntries(doc.value.statuses.map((s) => [s.code, s.name])))
  const groupName = computed(() => Object.fromEntries(doc.value.groups.map((g) => [g.id, g.name])))
  const storageKey = computed(() => `qa_${doc.value.docId}_${lang.value}`)

  function load() {
    let v = {}
    try {
      v = JSON.parse(localStorage.getItem(storageKey.value) || '{}')
    } catch {
      v = {}
    }
    status.value = v.s in statusName.value ? v.s : ''
    group.value = v.g in groupName.value ? v.g : ''
    query.value = ''
  }
  function save() {
    try {
      localStorage.setItem(storageKey.value, JSON.stringify({ s: status.value, g: group.value }))
    } catch {
      // trình duyệt chặn storage (vd mở file export) → bỏ qua
    }
  }
  watch(storageKey, load, { immediate: true })
  watch([status, group], save)

  function reset() {
    status.value = ''
    group.value = ''
    query.value = ''
  }
  function toggleStatus(code) {
    status.value = status.value === code ? '' : code
  }
  // Bấm nhãn ID ở tab QA → chỉ hiện đúng yêu cầu đó
  function focus(id) {
    reset()
    query.value = id
  }

  // Số lượng theo Trạng thái: tính trên Nhóm đang chọn (không tính Trạng thái)
  const summary = computed(() => {
    const base = doc.value.rows.filter((r) => !group.value || r.group === group.value)
    return doc.value.statuses.map((s) => ({ ...s, count: base.filter((r) => r.status === s.code).length }))
  })

  const rows = computed(() => {
    const q = query.value.trim().toLowerCase()
    // Ô tìm kiếm đúng bằng 1 ID (vd "fn1-04") → chỉ khớp ID đó, không khớp "FN1-04" nằm trong cột khác
    const exact = doc.value.rows.some((r) => r.id.toLowerCase() === q)
    return doc.value.rows.filter(
      (r) =>
        (!status.value || r.status === status.value) &&
        (!group.value || r.group === group.value) &&
        (!q ||
          (exact
            ? r.id.toLowerCase() === q
            : [...Object.values(r), statusName.value[r.status], groupName.value[r.group]]
                .join(' ')
                .toLowerCase()
                .includes(q))),
    )
  })

  return { status, group, query, statusName, groupName, summary, rows, reset, toggleStatus, focus }
}
