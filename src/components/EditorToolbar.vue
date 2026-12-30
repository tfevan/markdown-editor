<script setup lang="ts">
import BaseIcon from './BaseIcon.vue'
import { TOOLBAR_GROUPS, type ToolbarAction } from '@/constants/toolbar'
import type { FormatCommand } from '@/types/editor'

defineEmits<{ format: [command: FormatCommand] }>()

function tooltip({ label, shortcut }: ToolbarAction): string {
  return shortcut ? `${label} (Ctrl/⌘+${shortcut.toUpperCase()})` : label
}
</script>

<template>
  <div
    role="group"
    aria-label="Formatting"
    class="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-slate-200 px-2 py-1.5 dark:border-slate-800"
  >
    <template v-for="(group, index) in TOOLBAR_GROUPS" :key="index">
      <span v-if="index" aria-hidden="true" class="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700" />
      <button
        v-for="action in group"
        :key="action.command"
        type="button"
        :aria-label="action.label"
        :title="tooltip(action)"
        class="icon-button size-8 shrink-0"
        @click="$emit('format', action.command)"
      >
        <BaseIcon :path="action.icon" />
      </button>
    </template>
  </div>
</template>
