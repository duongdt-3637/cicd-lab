// Chữ giao diện (nhãn, nút, tiêu đề cột) theo ngôn ngữ.
// Nội dung QA không nằm ở đây – nó nằm trong backend/content/*.vi.json / *.ja.json.
export const LANGS = [
  { code: 'vi', label: 'VI' },
  { code: 'ja', label: '日本語' },
]

export const messages = {
  vi: {
    loading: 'Đang tải…',
    loadError: 'Không tải được nội dung ({0}). Tải lại trang để thử lại.',
    phaseNav: 'Phase',
    tabNav: 'Nội dung của Phase',
    langSwitch: 'Ngôn ngữ',
    exportHtml: 'Xuất HTML',
    exportDevOnly: 'Chỉ xuất được trên bản build (npm run build + npm run preview, hoặc stg).',
    exportError: 'Không xuất được file ({0}).',
    summary: 'Lọc nhanh theo Status',
    status: 'Status',
    type: 'Loại kiểm tra',
    where: 'Kiểm tra trên',
    search: 'Tìm kiếm',
    searchPlaceholder: 'NO, nội dung, nguồn…',
    all: 'Tất cả',
    reset: 'Xóa bộ lọc',
    count: '{0} / {1} mục',
    reviewLocked: '<b>Review xác nhận</b> / <b>Ghi chú review</b>: đang khoá, chức năng lưu sẽ có ở bản sau (Sprint 2).',
    colNo: 'NO',
    colCheck: 'Kiểm tra',
    colExpected: 'Mong muốn',
    colActual: 'Thực tế',
    colSource: 'Nguồn tham khảo',
    colMemo: 'Memo',
    colReview: 'Review xác nhận',
    colReviewSub: 'Tick khi đã tự kiểm chứng<br>Thực tế + Status',
    colReviewMemo: 'Ghi chú review',
    colReviewMemoSub: 'Kết quả kiểm chứng, điểm sai, cần sửa',
    reviewMemoPlaceholder: 'Kết quả kiểm chứng…',
    empty: 'Không có mục nào khớp bộ lọc. Bấm “Xóa bộ lọc” để xem toàn bộ.',
  },
  ja: {
    loading: '読み込み中…',
    loadError: '内容を読み込めませんでした（{0}）。ページを再読み込みしてください。',
    phaseNav: 'フェーズ',
    tabNav: 'フェーズの内容',
    langSwitch: '言語',
    exportHtml: 'HTMLエクスポート',
    exportDevOnly: 'ビルド版（npm run build + npm run preview、または stg）でのみエクスポートできます。',
    exportError: 'エクスポートできませんでした（{0}）。',
    summary: 'ステータスで絞り込み',
    status: 'ステータス',
    type: '確認区分',
    where: '確認対象',
    search: '検索',
    searchPlaceholder: 'No.、内容、参照元…',
    all: 'すべて',
    reset: '絞り込みをクリア',
    count: '{0} / {1} 件',
    reviewLocked: '',
    colNo: 'No.',
    colCheck: '確認項目',
    colExpected: '期待結果',
    colActual: '確認結果',
    colSource: '参照元',
    colMemo: '備考',
    colReview: '',
    colReviewSub: '',
    colReviewMemo: '',
    colReviewMemoSub: '',
    reviewMemoPlaceholder: '',
    empty: '条件に一致する項目がありません。「絞り込みをクリア」で全件を表示します。',
  },
}

// t('vi', 'count', 3, 36) → "3 / 36 mục"
export function t(lang, key, ...args) {
  const text = messages[lang]?.[key] ?? messages.vi[key] ?? key
  return args.reduce((s, a, i) => s.replace(`{${i}}`, a), text)
}
