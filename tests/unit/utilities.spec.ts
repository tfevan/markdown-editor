import { beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick } from 'vue'
import { useScrollSync } from '@/composables/useScrollSync'
import { THEME_STORAGE_KEY, useTheme } from '@/composables/useTheme'
import { getTextStats } from '@/utils/stats'

function scrollable(scrollHeight: number): HTMLElement {
  const element = document.createElement('div')
  Object.defineProperties(element, {
    scrollHeight: { value: scrollHeight },
    clientHeight: { value: 100 },
  })
  return element
}

describe('getTextStats', () => {
  it('counts words, characters, lines and reading time', () => {
    expect(getTextStats('## Hello world\nবাংলা লেখা')).toMatchObject({
      words: 4,
      lines: 2,
      readingMinutes: 1,
    })
    expect(getTextStats('👋')).toMatchObject({ words: 0, characters: 1, readingMinutes: 0 })
  })
})

describe('useScrollSync', () => {
  it('mirrors the relative position without echoing it back', () => {
    const { syncScroll } = useScrollSync()
    const source = scrollable(300)
    const target = scrollable(500)

    source.scrollTop = 100
    syncScroll(source, target)
    expect(target.scrollTop).toBe(200)

    source.scrollTop = 150
    syncScroll(target, source)
    expect(source.scrollTop).toBe(150)
  })
})

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
  })

  it('follows the system until the user chooses', async () => {
    const scope = effectScope()
    const state = scope.run(() => useTheme())

    expect(state?.theme.value).toBe('dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull()

    state?.toggleTheme()
    await nextTick()

    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
    scope.stop()
  })
})
