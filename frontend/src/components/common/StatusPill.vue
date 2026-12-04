<script setup>
// Nhãn Status (OK / NG / Pending / TODO). Màu theo mã, chữ theo ngôn ngữ (label). Màu ở styles/base.css (.s-*)
defineProps({
  code: { type: String, required: true },
  label: { type: String, required: true },
})
</script>

<template>
  <span :class="['pill', `s-${code}`]">{{ label }}</span>
</template>
