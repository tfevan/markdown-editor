<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import MarkdownEditor from '@/components/MarkdownEditor.vue'
import MarkdownPreview from '@/components/MarkdownPreview.vue'
import SplitPane from '@/components/SplitPane.vue'
import StatusBar from '@/components/StatusBar.vue'
import { useMarkdown } from '@/composables/useMarkdown'
import { useScrollSync } from '@/composables/useScrollSync'
import { useTheme } from '@/composables/useTheme'
import { SAMPLE_MARKDOWN } from '@/constants/sample'
import type { ViewMode } from '@/types/editor'

const source = ref(SAMPLE_MARKDOWN)
const viewMode = ref<ViewMode>('split')
const syncEnabled = ref(true)

const { html } = useMarkdown(source)
const { theme, toggleTheme } = useTheme()
const { syncScroll } = useScrollSync()

const editor = useTemplateRef('editor')
const preview = useTemplateRef('preview')

function onScroll(element: HTMLElement): void {
  const textarea = editor.value?.textarea
  const container = preview.value?.container

  if (!syncEnabled.value || viewMode.value !== 'split' || !textarea || !container) {
    return
  }

  syncScroll(element, element === textarea ? container : textarea)
}
</script>

<template>
  <div
    class="flex h-dvh flex-col bg-linear-to-br from-slate-100 via-slate-50 to-violet-100 text-slate-900 dark:from-slate-950 dark:via-slate-950 dark:to-indigo-950 dark:text-slate-100"
  >
    <AppHeader v-model:view-mode="viewMode" :theme="theme" @toggle-theme="toggleTheme" />

    <main class="min-h-0 flex-1 px-2 sm:px-6">
      <div
        class="h-full overflow-hidden rounded-2xl border border-slate-200 bg-white/90 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-black/40"
      >
        <SplitPane :mode="viewMode">
          <template #start>
            <MarkdownEditor ref="editor" v-model="source" @scroll="onScroll" />
          </template>
          <template #end>
            <MarkdownPreview ref="preview" :html="html" @scroll="onScroll" />
          </template>
        </SplitPane>
      </div>
    </main>

    <StatusBar v-model:sync-enabled="syncEnabled" :text="source" />
  </div>
</template>
