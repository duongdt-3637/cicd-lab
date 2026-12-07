<script setup>
// QA Board – 1 màn hình. App.vue chỉ ghép bố cục; logic nằm ở composables/, giao diện ở components/.
//
// Khu vực trên màn hình → file:
//   Nút VI / 日本語, nút Export    → components/layout/AppToolbar.vue
//   Thẻ Phase01 / Phase02          → components/layout/PhaseNav.vue
//   Tab FN-001 / FN-002 / API List → components/layout/TabNav.vue
//   Tab bảng QA (type "qa")        → components/qa/  (QaTableView ghép InfoTable, StatusSummary, QaFilterBar, QaTable)
//   Tab 要件一覧 (type "req")     → components/req/  (ReqTableView ghép InfoTable, StatusSummary, ReqFilterBar, ReqTable)
//   Tab API List (type "html")     → components/api/ApiListView.vue
//   File HTML export               → utils/exportHtml.js
import { computed, onMounted, ref } from 'vue'
import ApiListView from './components/api/ApiListView.vue'
import AppToolbar from './components/layout/AppToolbar.vue'
import PhaseNav from './components/layout/PhaseNav.vue'
import TabNav from './components/layout/TabNav.vue'
import QaTableView from './components/qa/QaTableView.vue'
import ReqTableView from './components/req/ReqTableView.vue'
import { useDocs } from './composables/useDocs.js'
import { useTabNav } from './composables/useTabNav.js'
import { LANGS, t } from './i18n.js'
import { exportPhaseHtml } from './utils/exportHtml.js'

const { exported, lang, phases, docs, error, apply, load } = useDocs()
const { currentTab, currentPhase, currentDoc, openTab, openPhase, openTabOrFirst } = useTabNav({
  phases,
  docs,
  lang,
  syncUrl: !exported,
})

// Bản tiếng Nhật dùng để báo cáo khách hàng → không có cột Review, có nút export
const isJa = computed(() => lang.value === 'ja')
const exporting = ref(false)
const tr = (key, ...args) => t(lang.value, key, ...args)

// Bấm nhãn ID yêu cầu ở tab QA → mở tab 要件一覧 cùng Phase, lọc đúng ID đó
const reqFocus = ref('')
function openReq(id) {
  const reqTab = currentPhase.value.tabs.find((tab) => tab.type === 'req')
  if (!reqTab) return
  reqFocus.value = id
  openTab(reqTab.docId)
  window.scrollTo({ top: 0 })
}

async function switchLang(code) {
  if (code !== lang.value && (await load(code))) openTabOrFirst(currentTab.value)
}

async function onExport() {
  if (import.meta.env.DEV) {
    alert(tr('exportDevOnly'))
    return
  }
  exporting.value = true
  try {
    await exportPhaseHtml({ phase: currentPhase.value, docs: docs.value, lang: lang.value })
  } catch (err) {
    alert(tr('exportError', err.message))
  } finally {
    exporting.value = false
  }
}

onMounted(async () => {
  if (exported) {
    apply(exported)
    openTabOrFirst('')
    return
  }
  const params = new URLSearchParams(location.search)
  const wanted = LANGS.some((l) => l.code === params.get('lang')) ? params.get('lang') : 'vi'
  if (await load(wanted)) openTabOrFirst(params.get('tab'))
})
</script>

<template>
  <div class="wrap">
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-else-if="!currentDoc" class="loading">{{ tr('loading') }}</p>

    <template v-else>
      <AppToolbar
        v-if="!exported"
        :lang="lang"
        :show-export="isJa"
        :exporting="exporting"
        :phase-label="currentPhase.label"
        @switch-lang="switchLang"
        @export="onExport"
      />
      <PhaseNav :phases="phases" :current-id="currentPhase.id" :lang="lang" @select="openPhase" />
      <TabNav :tabs="currentPhase.tabs" :current-tab="currentTab" :lang="lang" @select="openTab" />

      <QaTableView
        v-if="currentDoc.type === 'qa'"
        :doc="currentDoc"
        :lang="lang"
        :show-review="!isJa"
        @open-req="openReq"
      />
      <ReqTableView
        v-else-if="currentDoc.type === 'req'"
        :doc="currentDoc"
        :lang="lang"
        :focus-id="reqFocus"
        @focused="reqFocus = ''"
      />
      <ApiListView v-else :doc="currentDoc" />
    </template>
  </div>
</template>

<style scoped>
.wrap {
  max-width: 1480px; margin: 0 auto;
  padding-block: 28px 48px;
  padding-left: max(16px, env(safe-area-inset-left, 0px));
  padding-right: max(16px, env(safe-area-inset-right, 0px));
  display: grid; gap: 20px;
  /* minmax(0, 1fr): cột chỉ rộng bằng màn hình, bảng rộng hơn thì cuộn bên trong (không tràn ngang) */
  grid-template-columns: minmax(0, 1fr);
}
.loading { color: var(--muted); }
.error { color: var(--ng); background: var(--ng-bg); padding: 10px 14px; border-radius: 6px; margin: 0; }
</style>
