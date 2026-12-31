<script setup lang="ts">
import { useTemplateRef } from 'vue'

defineProps<{ html: string }>()
const emit = defineEmits<{ scroll: [element: HTMLElement] }>()
const container = useTemplateRef('container')

function onScroll(): void {
  if (container.value) {
    emit('scroll', container.value)
  }
}

defineExpose({ container })
</script>

<template>
  <section
    ref="container"
    aria-label="Preview"
    tabindex="0"
    class="h-full overflow-auto p-5 outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-inset sm:p-8 print-flow"
    @scroll.passive="onScroll"
  >
    <!-- eslint-disable-next-line vue/no-v-html -- sanitized by renderMarkdown() -->
    <article v-if="html" class="markdown-body mx-auto max-w-3xl!" v-html="html" />
    <p v-else class="grid h-full place-items-center text-sm text-slate-400">
      Nothing to preview yet.
    </p>
  </section>
</template>
