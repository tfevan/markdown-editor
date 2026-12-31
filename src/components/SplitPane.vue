<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import type { ViewMode } from '@/types/editor'

const MIN = 25
const MAX = 75
const STEP = 5
const DEFAULT = 50

defineProps<{ mode: ViewMode }>()

const container = useTemplateRef('container')
const size = ref(DEFAULT)
const dragging = ref(false)
const style = computed(() => ({ '--split': `${String(size.value)}%` }))

function resize(value: number): void {
  size.value = Math.min(MAX, Math.max(MIN, value))
}

function onPointerDown(event: PointerEvent): void {
  dragging.value = true
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}

function onPointerMove(event: PointerEvent): void {
  const bounds = container.value?.getBoundingClientRect()

  if (dragging.value && bounds?.width) {
    resize(((event.clientX - bounds.left) / bounds.width) * 100)
  }
}

function stopDragging(): void {
  dragging.value = false
}

function onKeydown(event: KeyboardEvent): void {
  const targets: Partial<Record<string, number>> = {
    ArrowLeft: size.value - STEP,
    ArrowRight: size.value + STEP,
    Home: MIN,
    End: MAX,
  }
  const target = targets[event.key]

  if (target !== undefined) {
    event.preventDefault()
    resize(target)
  }
}
</script>

<template>
  <div
    ref="container"
    :style="style"
    class="flex h-full min-h-0 flex-col md:flex-row print-flow"
    :class="{ 'cursor-col-resize select-none': dragging }"
  >
    <!-- v-show keeps the editor's undo history when the view changes. -->
    <div
      v-show="mode !== 'preview'"
      class="min-h-0 min-w-0 print-flow"
      :class="mode === 'split' ? 'flex-1 md:flex-none md:basis-(--split)' : 'flex-1'"
    >
      <slot name="start" />
    </div>

    <div
      v-show="mode === 'split'"
      role="separator"
      tabindex="0"
      aria-label="Resize editor and preview"
      aria-orientation="vertical"
      :aria-valuenow="Math.round(size)"
      :aria-valuemin="MIN"
      :aria-valuemax="MAX"
      class="h-px shrink-0 touch-none bg-slate-200 outline-none transition-colors hover:bg-violet-500 focus-visible:bg-violet-500 md:h-auto md:w-1 md:cursor-col-resize dark:bg-slate-800 no-print"
      :class="{ 'bg-violet-500!': dragging }"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="stopDragging"
      @lostpointercapture="stopDragging"
      @keydown="onKeydown"
      @dblclick="resize(DEFAULT)"
    />

    <div v-show="mode !== 'editor'" class="min-h-0 min-w-0 flex-1 no-print">
      <slot name="end" />
    </div>
  </div>
</template>
