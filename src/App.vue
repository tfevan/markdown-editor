<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import DocumentActions from '@/components/DocumentActions.vue'
import MarkdownEditor from '@/components/MarkdownEditor.vue'
import MarkdownPreview from '@/components/MarkdownPreview.vue'
import OutlinePanel from '@/components/OutlinePanel.vue'
import SplitPane from '@/components/SplitPane.vue'
import StatusBar from '@/components/StatusBar.vue'
import { useAutosave } from '@/composables/useAutosave'
import { useFileDrop } from '@/composables/useFileDrop'
import { useMarkdown } from '@/composables/useMarkdown'
import { useNotice } from '@/composables/useNotice'
import { useScrollSync } from '@/composables/useScrollSync'
import { useTheme } from '@/composables/useTheme'
import type { DocumentAction } from '@/constants/actions'
import { SAMPLE_MARKDOWN } from '@/constants/sample'
import type { ViewMode } from '@/types/editor'
import { buildHtmlDocument } from '@/utils/exportHtml'
import { ACCEPTED_EXTENSIONS, downloadFile, readMarkdownFile, toFileName } from '@/utils/files'
import { getOutline } from '@/utils/markdown/outline'
import { renderMarkdown } from '@/utils/markdown/renderMarkdown'

const { source, status } = useAutosave(SAMPLE_MARKDOWN)
const { html } = useMarkdown(source)
const { theme, toggleTheme } = useTheme()
const { syncScroll } = useScrollSync()
const { notice, notify } = useNotice()
const { isDragging } = useFileDrop((file) => void openFile(file))

const viewMode = ref<ViewMode>('split')
const syncEnabled = ref(true)
const outlineOpen = ref(false)
const headings = computed(() => (outlineOpen.value ? getOutline(html.value) : []))

const editor = useTemplateRef('editor')
const preview = useTemplateRef('preview')
const fileInput = useTemplateRef('fileInput')

/** Swaps the document through the editor, so that Ctrl+Z brings the old one back. */
async function replaceDocument(text: string, message: string): Promise<void> {
  if (viewMode.value === 'preview') {
    viewMode.value = 'split'
    await nextTick()
  }

  editor.value?.replaceAll(text)
  notify(`${message} Press Ctrl/⌘+Z to undo.`)
}

async function openFile(file: File): Promise<void> {
  try {
    await replaceDocument(await readMarkdownFile(file), `Opened ${file.name}.`)
  } catch (error) {
    notify(error instanceof Error ? error.message : 'The file could not be opened.')
  }
}

function onFileSelected(event: Event): void {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (file) {
    void openFile(file)
  }

  // Allows the same file to be chosen again.
  input.value = ''
}

async function copyHtml(): Promise<void> {
  try {
    await navigator.clipboard.writeText(renderMarkdown(source.value))
    notify('HTML copied to the clipboard.')
  } catch {
    notify('The browser blocked clipboard access.')
  }
}

// Exports render the latest source, not the debounced preview.
const actions: Record<DocumentAction, () => void> = {
  new: () => void replaceDocument('', 'Started a new document.'),
  open: () => fileInput.value?.click(),
  saveMarkdown: () => {
    downloadFile(toFileName(source.value, 'md'), source.value, 'text/markdown')
  },
  exportHtml: () => {
    const name = toFileName(source.value, 'html')
    const page = buildHtmlDocument(name.replace(/\.html$/, ''), renderMarkdown(source.value))
    downloadFile(name, page, 'text/html')
  },
  copyHtml: () => void copyHtml(),
  print: () => {
    window.print()
  },
}

async function showHeading(id: string): Promise<void> {
  if (viewMode.value === 'editor') {
    viewMode.value = 'split'
    await nextTick()
  }

  preview.value?.container?.querySelector(`#${CSS.escape(id)}`)?.scrollIntoView({ block: 'start' })
}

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
    class="print-flow flex h-dvh flex-col bg-linear-to-br from-slate-100 via-slate-50 to-violet-100 text-slate-900 dark:from-slate-950 dark:via-slate-950 dark:to-indigo-950 dark:text-slate-100"
  >
    <AppHeader
      v-model:view-mode="viewMode"
      class="no-print"
      :theme="theme"
      @toggle-theme="toggleTheme"
    >
      <DocumentActions v-model:outline-open="outlineOpen" @action="(id) => actions[id]()" />
    </AppHeader>

    <main class="print-flow flex min-h-0 flex-1 gap-2 px-2 sm:px-6">
      <aside
        v-if="outlineOpen"
        class="no-print w-40 shrink-0 rounded-2xl border border-slate-200 bg-white/90 sm:w-60 dark:border-slate-800 dark:bg-slate-900/80"
      >
        <OutlinePanel :headings="headings" @select="showHeading" />
      </aside>

      <div
        class="print-flow h-full min-w-0 flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-white/90 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-black/40"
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

    <StatusBar
      v-model:sync-enabled="syncEnabled"
      class="no-print"
      :text="source"
      :save-status="status"
    />

    <input
      ref="fileInput"
      type="file"
      class="hidden"
      :accept="ACCEPTED_EXTENSIONS.join(',')"
      @change="onFileSelected"
    />

    <div
      v-if="isDragging"
      class="no-print pointer-events-none fixed inset-3 z-20 grid place-items-center rounded-3xl border-2 border-dashed border-violet-500 bg-violet-500/15 text-lg font-semibold backdrop-blur-sm"
    >
      Drop your Markdown file to open it
    </div>

    <p role="status" class="no-print fixed inset-x-0 bottom-12 z-30 flex justify-center px-4">
      <span
        v-if="notice"
        class="rounded-xl bg-slate-900 px-4 py-2 text-sm text-white shadow-lg dark:bg-white dark:text-slate-900"
      >
        {{ notice }}
      </span>
    </p>
  </div>
</template>
