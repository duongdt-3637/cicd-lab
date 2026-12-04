<script setup>
// Bảng thông tin đầu trang (Chức năng, Đối tượng test, Môi trường …). CSS ở styles/base.css (.info-box, table.info)
defineProps({ items: { type: Array, required: true } })
</script>

<template>
  <div class="info-box">
    <table class="info">
      <tbody>
        <tr v-for="item in items" :key="item.label">
          <th scope="row">{{ item.label }}</th>
          <!-- html lấy từ JSON trong git (không phải do người dùng nhập) -->
          <td v-html="item.html"></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
