import { onScopeDispose, readonly, ref, type Ref } from 'vue'

const DURATION_MS = 4000

/** A short-lived status message. */
export function useNotice(): {
  notice: Readonly<Ref<string>>
  notify: (message: string) => void
} {
  const notice = ref('')
  let timer: ReturnType<typeof setTimeout> | undefined

  function notify(message: string): void {
    clearTimeout(timer)
    notice.value = message
    timer = setTimeout(() => {
      notice.value = ''
    }, DURATION_MS)
  }

  onScopeDispose(() => {
    clearTimeout(timer)
  })

  return { notice: readonly(notice), notify }
}
