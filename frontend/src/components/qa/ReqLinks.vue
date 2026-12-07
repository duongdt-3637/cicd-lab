<script setup>
// Nhãn ID yêu cầu ở cột Nguồn của bảng QA. Bấm → mở tab 要件一覧 lọc đúng ID đó.
// Không có ID → nhãn "Test bổ sung" (mục test ngoài tài liệu yêu cầu)
import { t } from '../../i18n.js'

defineProps({
  ids: { type: Array, default: () => [] },
  lang: { type: String, required: true },
})
const emit = defineEmits(['open'])
</script>

<template>
  <div class="req-links">
    <button
      v-for="id in ids"
      :key="id"
      type="button"
      class="tag tag-req"
      :title="t(lang, 'openReq', id)"
      @click="emit('open', id)"
    >
      {{ id }}
    </button>
    <span v-if="!ids.length" class="tag">{{ t(lang, 'extraTest') }}</span>
  </div>
</template>

<style scoped>
.req-links { margin-top: 6px; }
.tag {
  display: inline-block; margin: 0 4px 4px 0; padding: 1px 7px; border-radius: 4px;
  font-size: 11.5px; white-space: nowrap; border: 1px solid var(--line); color: var(--muted); background: var(--bg);
}
button.tag-req {
  font: inherit; font-family: var(--font-mono); font-size: 11.5px; cursor: pointer;
  color: var(--accent); background: var(--accent-soft); border-color: var(--accent);
}
button.tag-req:hover { text-decoration: underline; }
</style>
