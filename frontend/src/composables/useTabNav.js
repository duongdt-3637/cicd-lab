// Phase / tab đang mở. Đồng bộ lên URL (?lang=ja&tab=<docId>) để gửi link thẳng tới 1 tab.
import { computed, ref } from 'vue'

export function useTabNav({ phases, docs, lang, syncUrl }) {
  const currentTab = ref('')
  const lastTabOfPhase = {} // bấm lại Phase thì quay về tab mở lần cuối của Phase đó

  const currentPhase = computed(() => phases.value.find((p) => p.tabs.some((tab) => tab.docId === currentTab.value)))
  const currentDoc = computed(() => docs.value[currentTab.value])

  function openTab(docId) {
    currentTab.value = docId
    lastTabOfPhase[currentPhase.value.id] = docId
    // file export mở bằng file:// → không đổi URL
    if (syncUrl) history.replaceState(null, '', `?lang=${lang.value}&tab=${encodeURIComponent(docId)}`)
  }

  function openPhase(phase) {
    openTab(lastTabOfPhase[phase.id] || phase.tabs[0].docId)
  }

  // Mở tab mong muốn nếu có, không thì mở tab đầu tiên
  function openTabOrFirst(docId) {
    openTab(docs.value[docId] ? docId : phases.value[0].tabs[0].docId)
  }

  return { currentTab, currentPhase, currentDoc, openTab, openPhase, openTabOrFirst }
}
