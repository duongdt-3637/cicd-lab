<script setup>
// 1 tab type "html" (hiện là API List): hiển thị nguyên HTML trong JSON.
// html lấy từ JSON trong git (không phải do người dùng nhập) nên dùng v-html được.
// Nội dung v-html không nhận CSS scoped thường → dùng :deep()
defineProps({ doc: { type: Object, required: true } })
</script>

<template>
  <section class="auth" v-html="doc.html"></section>
</template>

<style scoped>
.auth { display: grid; gap: 20px; grid-template-columns: minmax(0, 1fr); }
.auth :deep(h2) { margin: 0 0 8px; font-size: 16px; font-weight: 700; }
.auth :deep(p), .auth :deep(ol), .auth :deep(ul.notes) { margin: 0; max-width: 90ch; }
.auth :deep(ol), .auth :deep(ul.notes) { padding-left: 22px; display: grid; gap: 4px; }
.auth :deep(code) { font-family: var(--font-mono); font-size: 12px; background: var(--code-bg); padding: 1px 4px; border-radius: 3px; word-break: break-word; }
.auth :deep(.table-box table) { min-width: 640px; }
.auth :deep(td.path) { font-family: var(--font-mono); font-size: 12.5px; white-space: nowrap; }
</style>
