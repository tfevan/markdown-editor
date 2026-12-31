<script setup lang="ts">
import BaseIcon from './BaseIcon.vue'
import { DOCUMENT_ACTIONS, type DocumentAction } from '@/constants/actions'

defineEmits<{ action: [id: DocumentAction] }>()

const outlineOpen = defineModel<boolean>('outlineOpen', { required: true })

const OUTLINE_ICON = 'M4 6h16M8 12h12M8 18h12M4 12h.01M4 18h.01'
</script>

<template>
  <div role="group" aria-label="Document" class="flex items-center gap-1">
    <button
      v-for="item in DOCUMENT_ACTIONS"
      :key="item.id"
      type="button"
      :aria-label="item.label"
      :title="item.label"
      class="icon-button size-9"
      @click="$emit('action', item.id)"
    >
      <BaseIcon :path="item.icon" />
    </button>

    <button
      type="button"
      aria-label="Outline"
      title="Outline"
      :aria-pressed="outlineOpen"
      class="icon-button size-9 aria-pressed:bg-violet-500/20"
      @click="outlineOpen = !outlineOpen"
    >
      <BaseIcon :path="OUTLINE_ICON" />
    </button>
  </div>
</template>
