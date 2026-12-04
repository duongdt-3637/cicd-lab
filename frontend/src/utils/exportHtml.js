// Export 1 Phase → 1 file HTML mở offline được (vẫn lọc / tìm kiếm được).
// Cách làm: lấy chính file JS + CSS của bản build đang chạy, nhúng cùng dữ liệu Phase vào 1 file.
// File export chạy lại app này ở "chế độ export" (đọc window.__QA_EXPORT__, xem useDocs.js).
// Chỉ chạy trên bản build: ở `npm run dev` không có file JS đã bundle.

const END = '</' + 'script>' // tách chuỗi để không vô tình đóng thẻ <script> khi nhúng

export async function exportPhaseHtml({ phase, docs, lang }) {
  const data = {
    lang,
    phases: [phase],
    docs: Object.fromEntries(phase.tabs.map((tab) => [tab.docId, docs[tab.docId]])),
  }
  const jsUrl = document.querySelector('script[type="module"][src]').src
  const cssUrl = document.querySelector('link[rel="stylesheet"][href*="/assets/"]').href
  const [js, css] = await Promise.all([jsUrl, cssUrl].map((u) => fetch(u).then((r) => r.text())))
  const fonts = document.querySelector('link[href*="fonts.googleapis.com/css"]')?.outerHTML ?? ''
  // "<" trong dữ liệu / "</script" trong JS → escape để không vô tình đóng thẻ <script>
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>QA ${phase.label} ${phase.name}</title>
${fonts}
<style>${css}</style>
<script>window.__QA_EXPORT__ = ${json}${END}
</head>
<body>
<div id="app"></div>
<script type="module">${js.replace(/<\/script/gi, '<\\/script')}${END}
</body>
</html>
`
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  download(html, `QA_${phase.label}_${lang}_${date}.html`)
}

function download(text, filename) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/html' }))
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
}
