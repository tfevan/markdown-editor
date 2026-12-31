<script setup lang="ts">
import BaseIcon from './BaseIcon.vue'
import type { Theme, ViewMode } from '@/types/editor'

defineProps<{ theme: Theme }>()
defineEmits<{ toggleTheme: [] }>()

const viewMode = defineModel<ViewMode>('viewMode', { required: true })

const modes: readonly { value: ViewMode; label: string }[] = [
  { value: 'editor', label: 'Editor' },
  { value: 'split', label: 'Split' },
  { value: 'preview', label: 'Preview' },
]

const SUN =
  'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19'
const MOON = 'M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z'
</script>

<template>
  <header class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
    <div class="flex items-center gap-3">
      <span
        aria-hidden="true"
        class="grid size-9 place-items-center rounded-xl bg-linear-to-br from-violet-500 to-indigo-600 text-sm font-bold text-white shadow-lg shadow-indigo-500/30"
      >
        M↓
      </span>
      <div>
        <h1 class="text-base leading-tight font-semibold tracking-tight">Markdown Editor</h1>
        <p class="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
          Write, preview, done.
        </p>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <slot />
      <div
        role="group"
        aria-label="View mode"
        class="flex rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800/80"
      >
        <button
          v-for="mode in modes"
          :key="mode.value"
          type="button"
          :aria-pressed="viewMode === mode.value"
          class="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-violet-500 aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:shadow-sm dark:text-slate-400 dark:hover:text-white dark:aria-pressed:bg-slate-700 dark:aria-pressed:text-white"
          @click="viewMode = mode.value"
        >
          {{ mode.label }}
        </button>
      </div>

      <button
        type="button"
        :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
        class="icon-button size-9"
        @click="$emit('toggleTheme')"
      >
        <BaseIcon :path="theme === 'dark' ? SUN : MOON" />
      </button>
    </div>
  </header>
</template>
