<script setup lang="ts">
import type { Heading } from '@/utils/markdown/outline'

defineProps<{ headings: Heading[] }>()
defineEmits<{ select: [id: string] }>()
</script>

<template>
  <nav aria-label="Outline" class="h-full overflow-auto p-3">
    <h2 class="px-2 pb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">Outline</h2>

    <ul v-if="headings.length">
      <li v-for="heading in headings" :key="heading.id">
        <button
          type="button"
          class="w-full truncate rounded-lg py-1.5 pr-2 text-left text-sm text-slate-600 hover:bg-slate-200/70 focus-visible:outline-2 focus-visible:outline-violet-500 dark:text-slate-300 dark:hover:bg-slate-800"
          :style="{ paddingLeft: `${String(heading.level * 0.75 - 0.25)}rem` }"
          @click="$emit('select', heading.id)"
        >
          {{ heading.text }}
        </button>
      </li>
    </ul>
    <p v-else class="px-2 text-sm text-slate-400">No headings yet.</p>
  </nav>
</template>
