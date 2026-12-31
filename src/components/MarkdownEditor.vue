<script setup lang="ts">
import { useTemplateRef } from 'vue'
import EditorToolbar from './EditorToolbar.vue'
import { SHORTCUTS } from '@/constants/toolbar'
import type { FormatCommand, Selection, TextEdit } from '@/types/editor'
import { applyEdit } from '@/utils/editor/applyEdit'
import { continueList, formatSelection, indent, outdent } from '@/utils/editor/format'

const source = defineModel<string>({ required: true })
const emit = defineEmits<{ scroll: [element: HTMLElement] }>()
const textarea = useTemplateRef('textarea')

// Escape lets the next Tab leave the editor, so keyboard users are not trapped.
let releaseTab = false

function edit(create: (selection: Selection) => TextEdit | null): boolean {
  const element = textarea.value

  if (!element) {
    return false
  }

  const result = create({
    text: element.value,
    start: element.selectionStart,
    end: element.selectionEnd,
  })

  if (result) {
    applyEdit(element, result)
  }

  return result !== null
}

function format(command: FormatCommand): void {
  edit((selection) => formatSelection(command, selection))
}

function onKeydown(event: KeyboardEvent): void {
  if (event.isComposing) {
    return
  }

  const modifier = event.ctrlKey || event.metaKey
  const command = modifier && !event.altKey ? SHORTCUTS.get(event.key.toLowerCase()) : undefined

  if (command) {
    event.preventDefault()
    format(command)
  } else if (event.key === 'Tab' && !modifier && !releaseTab) {
    event.preventDefault()
    edit(event.shiftKey ? outdent : indent)
  } else if (event.key === 'Enter' && !modifier && !event.shiftKey && edit(continueList)) {
    event.preventDefault()
  }

  if (event.key !== 'Shift') {
    releaseTab = event.key === 'Escape'
  }
}

function onScroll(): void {
  if (textarea.value) {
    emit('scroll', textarea.value)
  }
}

/** Replaces the whole document as a single undoable edit. */
function replaceAll(text: string): void {
  edit(({ text: current }) => ({
    from: 0,
    to: current.length,
    insert: text,
    selectionStart: 0,
    selectionEnd: 0,
  }))
}

defineExpose({ textarea, replaceAll })
</script>

<template>
  <section aria-label="Editor" class="flex h-full min-h-0 flex-col">
    <EditorToolbar @format="format" />
    <textarea
      ref="textarea"
      v-model="source"
      aria-label="Markdown source"
      aria-describedby="editor-help"
      placeholder="Start writing Markdown…"
      spellcheck="false"
      class="min-h-0 flex-1 resize-none bg-transparent p-5 font-mono text-sm leading-7 caret-violet-500 outline-none sm:p-6"
      @keydown="onKeydown"
      @scroll.passive="onScroll"
    />
    <p id="editor-help" class="sr-only">Press Escape, then Tab, to leave the editor.</p>
  </section>
</template>
