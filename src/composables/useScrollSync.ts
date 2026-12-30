/** Mirrors the relative scroll position of one element onto another. */
export function useScrollSync(): {
  syncScroll: (source: HTMLElement, target: HTMLElement) => void
} {
  // Positions set by us, so the resulting scroll events are not echoed back.
  const expected = new WeakMap<HTMLElement, number>()

  function syncScroll(source: HTMLElement, target: HTMLElement): void {
    const echo = expected.get(source)
    expected.delete(source)

    if (echo !== undefined && Math.abs(source.scrollTop - echo) <= 1) {
      return
    }

    const range = source.scrollHeight - source.clientHeight
    const ratio = range > 0 ? source.scrollTop / range : 0
    const top = ratio * Math.max(target.scrollHeight - target.clientHeight, 0)

    if (Math.abs(target.scrollTop - top) > 1) {
      expected.set(target, top)
      target.scrollTop = top
    }
  }

  return { syncScroll }
}
