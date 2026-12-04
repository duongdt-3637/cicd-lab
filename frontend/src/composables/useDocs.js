// Dữ liệu QA Board: ngôn ngữ đang dùng + danh sách Phase + nội dung từng tab.
// Hai nguồn dữ liệu:
//   - Bình thường: gọi GET /api/docs?lang=
//   - File HTML đã export: dữ liệu nhúng sẵn trong window.__QA_EXPORT__ (không gọi API)
import { ref } from 'vue'
import { t } from '../i18n.js'
import { fetchDocs } from '../services/docs.js'

export function useDocs() {
  const exported = window.__QA_EXPORT__ ?? null
  const lang = ref('vi')
  const phases = ref([])
  const docs = ref({})
  const error = ref('')

  function apply(data) {
    lang.value = data.lang
    phases.value = data.phases
    docs.value = data.docs
  }

  // Trả về true nếu tải được. Lỗi → error hiển thị theo ngôn ngữ đang muốn tải.
  async function load(code) {
    error.value = ''
    try {
      apply(await fetchDocs(code))
      return true
    } catch (err) {
      error.value = t(code, 'loadError', err.message)
      return false
    }
  }

  return { exported, lang, phases, docs, error, apply, load }
}
