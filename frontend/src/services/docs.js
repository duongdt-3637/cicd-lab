// Gọi backend. Mọi URL API nằm ở folder services/ → Sprint 3 thêm token chỉ cần sửa ở đây.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

// GET /api/docs?lang= → { lang, phases: [...], docs: { docId: {...} } }
export async function fetchDocs(lang) {
  const res = await fetch(`${API_BASE_URL}docs?lang=${encodeURIComponent(lang)}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}
