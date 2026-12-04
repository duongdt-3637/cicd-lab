<script setup>
// QA Board – 1 màn hình: chọn Phase → chọn tab → hiển thị nội dung tab.
// Toàn bộ nội dung lấy 1 lần từ GET /api/docs. Tab đang mở lưu trên URL (?tab=<docId>) để gửi link thẳng.
import { computed, onMounted, ref } from 'vue'
import QaTableView from './components/QaTableView.vue'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

const phases = ref([])
const docs = ref({})
const error = ref('')
const currentTab = ref('')
const lastTabOfPhase = {} // bấm lại Phase thì quay về tab mở lần cuối của Phase đó

const currentPhase = computed(() => phases.value.find((p) => p.tabs.some((t) => t.docId === currentTab.value)))
const currentDoc = computed(() => docs.value[currentTab.value])

function openTab(docId) {
  currentTab.value = docId
  lastTabOfPhase[currentPhase.value.id] = docId
  history.replaceState(null, '', `?tab=${encodeURIComponent(docId)}`)
}

function openPhase(phase) {
  openTab(lastTabOfPhase[phase.id] || phase.tabs[0].docId)
}

onMounted(async () => {
  try {
    const res = await fetch(`${API_BASE_URL}docs`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    phases.value = data.phases
    docs.value = data.docs
    const fromUrl = new URLSearchParams(location.search).get('tab')
    openTab(data.docs[fromUrl] ? fromUrl : data.phases[0].tabs[0].docId)
  } catch (err) {
    error.value = `Không tải được nội dung (${err.message}). Tải lại trang để thử lại.`
  }
})
</script>

<template>
  <div class="wrap">
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-else-if="!currentDoc" class="loading">Đang tải…</p>

    <template v-else>
      <nav class="phase-nav" aria-label="Phase">
        <button
          v-for="p in phases"
          :key="p.id"
          type="button"
          :aria-pressed="p.id === currentPhase.id"
          @click="openPhase(p)"
        >
          <small>{{ p.label }}</small><span>{{ p.name }}</span><em>{{ p.desc }}</em>
        </button>
      </nav>

      <nav class="tabs" role="tablist" aria-label="Nội dung của Phase">
        <button
          v-for="t in currentPhase.tabs"
          :key="t.docId"
          type="button"
          role="tab"
          :aria-selected="t.docId === currentTab"
          @click="openTab(t.docId)"
        >
          <b v-if="t.code">{{ t.code }}</b>{{ t.label }}
        </button>
      </nav>

      <QaTableView v-if="currentDoc.type === 'qa'" :doc="currentDoc" />
      <!-- type "html": html lấy từ JSON trong git (không phải do người dùng nhập) -->
      <section v-else class="auth" v-html="currentDoc.html"></section>
    </template>
  </div>
</template>

<style>
/* CSS lấy từ mockup. Màu khai báo bằng biến → light / dark tự đổi theo hệ thống */
:root {
  --bg: #f5f7f9;
  --surface: #ffffff;
  --fg: #16212b;
  --muted: #5b6b78;
  --line: #dde3e9;
  --accent: #0b5f7a;
  --accent-soft: #e2f0f4;
  --ok: #1d7a45;
  --ok-bg: #e3f4ea;
  --ng: #b42318;
  --ng-bg: #fdeceb;
  --pend: #9a5b00;
  --pend-bg: #fdf2dc;
  --todo: #56636e;
  --todo-bg: #eceff2;
  --code-bg: #eef2f5;
  --font-body: 'Be Vietnam Pro', 'Noto Sans JP', system-ui, sans-serif;
  --font-jp: 'Noto Sans JP', 'Be Vietnam Pro', sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  color-scheme: light;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0f161c;
    --surface: #172129;
    --fg: #e3eaf0;
    --muted: #93a3b0;
    --line: #2a3742;
    --accent: #5cc0dc;
    --accent-soft: #163441;
    --ok: #6fd39a;
    --ok-bg: #173527;
    --ng: #ff8f84;
    --ng-bg: #3e1d1b;
    --pend: #f2c063;
    --pend-bg: #3b2c12;
    --todo: #b3bfc9;
    --todo-bg: #26313a;
    --code-bg: #212d36;
    color-scheme: dark;
  }
}
* { box-sizing: border-box; }
body {
  margin: 0;
  background: var(--bg); color: var(--fg);
  font-family: var(--font-body); font-size: 14px; line-height: 1.5;
}
.wrap {
  max-width: 1480px; margin: 0 auto;
  padding-block: 28px 48px;
  padding-left: max(16px, env(safe-area-inset-left, 0px));
  padding-right: max(16px, env(safe-area-inset-right, 0px));
  display: grid; gap: 20px;
}
/* Cột grid mặc định không co nhỏ hơn nội dung → bảng rộng làm tràn ngang trên điện thoại.
   minmax(0, 1fr) = cột chỉ rộng bằng màn hình, phần rộng hơn cuộn trong .table-box / .info-box */
.wrap, header, .auth { grid-template-columns: minmax(0, 1fr); }
.loading { color: var(--muted); }
.error { color: var(--ng); background: var(--ng-bg); padding: 10px 14px; border-radius: 6px; margin: 0; }
header { display: grid; gap: 6px; }
h1 { margin: 0; font-size: 24px; font-weight: 700; text-wrap: balance; }

/* Bảng thông tin */
.info-box { margin-top: 8px; max-width: 820px; overflow-x: auto; }
table.info { min-width: 0; width: 100%; border: 1px solid var(--line); border-collapse: collapse; background: var(--surface); font-size: 13px; }
table.info th, table.info td { border: 1px solid var(--line); padding: 7px 12px; vertical-align: top; }
table.info th { width: 170px; background: var(--accent-soft); color: var(--fg); font-weight: 600; white-space: nowrap; text-align: left; }
table.info td:empty::before { content: "\00a0"; }
table.info ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 3px; }
@media (max-width: 520px) { table.info th { width: auto; white-space: normal; } }
table.info code, td code, footer code {
  font-family: var(--font-mono); font-size: 12px; background: var(--code-bg); padding: 1px 4px; border-radius: 3px; word-break: break-word;
}

/* Tóm tắt Status */
.summary { display: flex; flex-wrap: wrap; gap: 10px; }
.stat {
  display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; row-gap: 2px;
  padding: 8px 14px; border-radius: 6px; border: 1px solid var(--line); background: var(--surface);
  font-variant-numeric: tabular-nums; cursor: pointer; font: inherit; color: inherit; text-align: left; max-width: 300px;
}
.stat b { font-size: 20px; }
.stat[aria-pressed="true"] { border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); }
.stat .dot { width: 8px; height: 8px; border-radius: 50%; align-self: center; }
.stat small { flex-basis: 100%; color: var(--muted); font-size: 12px; line-height: 1.4; }

/* Bộ lọc */
.filters { display: flex; flex-wrap: wrap; gap: 12px 20px; align-items: end; }
.field { display: grid; gap: 4px; min-width: 0; }
.field label { font-size: 12px; color: var(--muted); font-weight: 500; letter-spacing: .02em; }
select, input[type="search"] {
  font: inherit; color: var(--fg); background: var(--surface);
  border: 1px solid var(--line); border-radius: 6px; padding: 7px 10px; min-width: 0;
}
input[type="search"] { width: min(320px, 100%); }
select:focus-visible, input:focus-visible, button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.reset { font: inherit; background: none; border: 0; color: var(--accent); cursor: pointer; padding: 7px 4px; text-decoration: underline; }
.count { color: var(--muted); font-size: 13px; font-variant-numeric: tabular-nums; margin-left: auto; }
.review-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; font-size: 13px; }
.rv-help { flex-basis: 100%; color: var(--muted); font-size: 12.5px; max-width: 110ch; margin: 0; }

/* Bảng QA */
.table-box { overflow-x: auto; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); }
table { border-collapse: collapse; width: 100%; min-width: 1680px; }
th, td { text-align: left; vertical-align: top; padding: 9px 10px; border-bottom: 1px solid var(--line); }
thead th {
  position: sticky; top: 0; background: var(--surface); z-index: 1;
  font-size: 12px; font-weight: 600; color: var(--muted); letter-spacing: .03em; white-space: nowrap;
  box-shadow: inset 0 -1px 0 var(--line);
}
tbody tr:hover td { background: var(--accent-soft); }
tbody tr:last-child td { border-bottom: 0; }
td.no { font-family: var(--font-mono); font-size: 12px; white-space: nowrap; color: var(--muted); }
td.type { white-space: nowrap; font-size: 13px; }
td.chk { font-weight: 600; min-width: 140px; }
td.exp, td.act { min-width: 220px; }
td.where { min-width: 130px; }
td.src { font-family: var(--font-jp); font-size: 12px; color: var(--muted); min-width: 120px; }
td.memo { min-width: 220px; font-size: 13px; }
td.memo:empty::before { content: "–"; color: var(--muted); }
.tag {
  display: inline-block; margin: 0 4px 4px 0; padding: 1px 7px; border-radius: 4px;
  font-size: 11.5px; white-space: nowrap; border: 1px solid var(--line); color: var(--muted); background: var(--bg);
}
.tag-csv { font-family: var(--font-mono); color: var(--accent); background: var(--accent-soft); border-color: transparent; }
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
.empty { padding: 28px; text-align: center; color: var(--muted); }
:lang(ja), .jp { font-family: var(--font-jp); }

/* Nhãn Status / Role */
.pill { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.s-OK { color: var(--ok); background: var(--ok-bg); }
.s-NG { color: var(--ng); background: var(--ng-bg); }
.s-Pending { color: var(--pend); background: var(--pend-bg); }
.s-todo { color: var(--todo); background: var(--todo-bg); }
.dot.s-OK { background: var(--ok); }
.dot.s-NG { background: var(--ng); }
.dot.s-Pending { background: var(--pend); }
.dot.s-todo { background: var(--todo); }
tr.row-NG td.no { box-shadow: inset 3px 0 0 var(--ng); }
tr.row-Pending td.no { box-shadow: inset 3px 0 0 var(--pend); }
.r-ADMIN { color: var(--ng); background: var(--ng-bg); }
.r-USER { color: var(--accent); background: var(--accent-soft); }
.r-Public { color: var(--todo); background: var(--todo-bg); }

/* Điều hướng 2 tầng: chọn Phase, rồi chọn tab trong Phase */
.phase-nav { display: flex; flex-wrap: wrap; gap: 10px; }
.phase-nav button {
  font: inherit; color: var(--fg); text-align: left; cursor: pointer;
  background: var(--surface); border: 1px solid var(--line); border-radius: 8px;
  padding: 10px 16px; display: grid; gap: 1px; flex: 1 1 220px; max-width: 340px; min-width: 0;
}
.phase-nav button small { font-size: 11px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
.phase-nav button span { font-size: 15px; font-weight: 700; }
.phase-nav button em { font-style: normal; font-size: 12px; color: var(--muted); }
.phase-nav button:hover { border-color: var(--accent); }
.phase-nav button[aria-pressed="true"] { background: var(--accent-soft); border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); }
.phase-nav button[aria-pressed="true"] small { color: var(--accent); }
.tabs { display: flex; flex-wrap: wrap; gap: 0; border-bottom: 1px solid var(--line); margin-top: -8px; }
.tabs button {
  font: inherit; font-family: var(--font-body); color: var(--muted); background: none; border: 0; cursor: pointer;
  padding: 10px 18px; margin-bottom: -1px; border-bottom: 3px solid transparent;
}
.tabs button b { font-family: var(--font-mono); font-weight: 500; margin-right: 6px; }
.tabs button[aria-selected="true"] { color: var(--fg); font-weight: 600; border-bottom-color: var(--accent); }
.tabs button[aria-selected="true"] b { color: var(--accent); }
footer { color: var(--muted); font-size: 12px; }

/* Tab type "html" (API List) */
.auth { display: grid; gap: 20px; }
.auth h2 { margin: 0 0 8px; font-size: 16px; font-weight: 700; }
.auth p, .auth ol, .auth ul.notes { margin: 0; max-width: 90ch; }
.auth ol, .auth ul.notes { padding-left: 22px; display: grid; gap: 4px; }
.auth code { font-family: var(--font-mono); font-size: 12px; background: var(--code-bg); padding: 1px 4px; border-radius: 3px; word-break: break-word; }
.auth .table-box table { min-width: 640px; }
.auth td.path { font-family: var(--font-mono); font-size: 12.5px; white-space: nowrap; }
</style>
