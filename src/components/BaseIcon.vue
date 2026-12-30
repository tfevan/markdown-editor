<script setup lang="ts">
defineProps<{ path: string }>()
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class="size-4"
  >
    <path :d="path" />
  </svg>
</template>
