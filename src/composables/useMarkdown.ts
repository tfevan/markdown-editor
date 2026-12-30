import { readonly, ref, watch, type Ref } from 'vue'
import type { UseMarkdownOptions } from '@/types/markdown'
import { renderMarkdown } from '@/utils/markdown/renderMarkdown'

const DEFAULT_DEBOUNCE_MS = 150

/** Keeps a sanitized HTML rendering in sync with a Markdown source. */
export function useMarkdown(
  source: Readonly<Ref<string>>,
  { debounceMs = DEFAULT_DEBOUNCE_MS }: UseMarkdownOptions = {},
): { html: Readonly<Ref<string>> } {
  const html = ref(renderMarkdown(source.value))

  watch(source, (value, _previous, onCleanup) => {
    const timer = setTimeout(() => {
      html.value = renderMarkdown(value)
    }, debounceMs)

    onCleanup(() => {
      clearTimeout(timer)
    })
  })

  return { html: readonly(html) }
}
