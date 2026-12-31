import { onScopeDispose, ref, watch, type Ref } from 'vue'

export const SOURCE_STORAGE_KEY = 'markdown-editor:source'

const SAVE_DELAY_MS = 500

export type SaveStatus = 'saved' | 'saving' | 'failed'

function load(fallback: string): string {
  try {
    return localStorage.getItem(SOURCE_STORAGE_KEY) ?? fallback
  } catch {
    return fallback
  }
}

/** A document that is restored from, and saved to, local storage. */
export function useAutosave(fallback: string): { source: Ref<string>; status: Ref<SaveStatus> } {
  const source = ref(load(fallback))
  const status = ref<SaveStatus>('saved')
  let timer: ReturnType<typeof setTimeout> | undefined

  function flush(): void {
    if (timer === undefined) {
      return
    }

    clearTimeout(timer)
    timer = undefined

    try {
      localStorage.setItem(SOURCE_STORAGE_KEY, source.value)
      status.value = 'saved'
    } catch {
      // Quota exceeded or storage blocked: tell the user instead of losing work silently.
      status.value = 'failed'
    }
  }

  watch(source, () => {
    clearTimeout(timer)
    status.value = 'saving'
    timer = setTimeout(flush, SAVE_DELAY_MS)
  })

  // Saves pending changes when the tab is closed or reloaded.
  window.addEventListener('pagehide', flush)

  onScopeDispose(() => {
    window.removeEventListener('pagehide', flush)
    flush()
  })

  return { source, status }
}
