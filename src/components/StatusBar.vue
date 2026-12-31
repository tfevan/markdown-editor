<script setup lang="ts">
import { computed } from 'vue'
import type { SaveStatus } from '@/composables/useAutosave'
import { getTextStats } from '@/utils/stats'

const props = defineProps<{ text: string; saveStatus: SaveStatus }>()
const syncEnabled = defineModel<boolean>('syncEnabled', { required: true })
const stats = computed(() => getTextStats(props.text))

const SAVE_LABELS: Record<SaveStatus, string> = {
  saved: 'Saved in this browser',
  saving: 'Saving…',
  failed: 'Not saved: storage is unavailable',
}
</script>

<template>
  <footer
    class="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs text-slate-500 sm:px-6 dark:text-slate-400"
  >
    <ul class="flex gap-4 tabular-nums" aria-label="Document statistics">
      <li>Words: {{ stats.words.toLocaleString() }}</li>
      <li>Characters: {{ stats.characters.toLocaleString() }}</li>
      <li class="hidden sm:block">Lines: {{ stats.lines.toLocaleString() }}</li>
      <li class="hidden sm:block">{{ stats.readingMinutes }} min read</li>
    </ul>

    <span :class="{ 'font-medium text-red-600 dark:text-red-400': saveStatus === 'failed' }">
      {{ SAVE_LABELS[saveStatus] }}
    </span>

    <label class="flex cursor-pointer items-center gap-2">
      <input
        v-model="syncEnabled"
        type="checkbox"
        class="size-3.5 cursor-pointer accent-violet-600"
      />
      Sync scroll
    </label>
  </footer>
</template>
