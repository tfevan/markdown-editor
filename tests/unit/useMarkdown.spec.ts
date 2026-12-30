import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref, type Ref } from 'vue'
import { useMarkdown } from '@/composables/useMarkdown'
import type { UseMarkdownOptions } from '@/types/markdown'

function setup(
  source: Ref<string>,
  options?: UseMarkdownOptions,
): { html: Readonly<Ref<string>>; stop: () => void } {
  const scope = effectScope()
  const result = scope.run(() => useMarkdown(source, options))

  if (!result) {
    throw new Error('The effect scope is inactive')
  }

  return {
    html: result.html,
    stop: (): void => {
      scope.stop()
    },
  }
}

describe('useMarkdown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders immediately, then debounces updates', async () => {
    const source = ref('one')
    const { html, stop } = setup(source, { debounceMs: 100 })

    expect(html.value).toContain('one')

    source.value = 'two'
    await nextTick()
    vi.advanceTimersByTime(50)
    source.value = 'three'
    await nextTick()
    vi.advanceTimersByTime(99)

    expect(html.value).toContain('one')

    vi.advanceTimersByTime(1)

    expect(html.value).toContain('three')
    stop()
  })

  it('cancels a pending render when disposed', async () => {
    const source = ref('one')
    const { html, stop } = setup(source)

    source.value = 'two'
    await nextTick()
    stop()
    vi.runAllTimers()

    expect(html.value).toContain('one')
  })
})
