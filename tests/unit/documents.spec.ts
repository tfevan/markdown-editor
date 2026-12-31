import { enableAutoUnmount, flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, assert, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick } from 'vue'
import App from '@/App.vue'
import { SOURCE_STORAGE_KEY, useAutosave } from '@/composables/useAutosave'
import { buildHtmlDocument } from '@/utils/exportHtml'
import { MAX_FILE_BYTES, readMarkdownFile, toFileName } from '@/utils/files'
import { getOutline } from '@/utils/markdown/outline'

enableAutoUnmount(afterEach)

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('files', () => {
  it('reads Markdown and normalizes line endings', async () => {
    await expect(readMarkdownFile(new File(['a\r\nb'], 'A.MD'))).resolves.toBe('a\nb')
  })

  it('rejects unsupported and oversized files', async () => {
    const big = new File(['x'.repeat(MAX_FILE_BYTES + 1)], 'big.md')

    await expect(readMarkdownFile(new File(['x'], 'a.exe'))).rejects.toThrow('supported')
    await expect(readMarkdownFile(big)).rejects.toThrow('larger')
  })

  it('names downloads after the first heading', () => {
    expect(toFileName('# Hello, World!', 'md')).toBe('hello-world.md')
    expect(toFileName('# ../../etc', 'html')).toBe('etc.html')
    expect(toFileName('no heading', 'md')).toBe('document.md')
  })

  it('escapes the title of exported pages', () => {
    expect(buildHtmlDocument('<x>', '<p>ok</p>')).toContain('<title>&lt;x&gt;</title>')
  })
})

describe('getOutline', () => {
  it('returns headings with their level', () => {
    expect(getOutline('<h2 id="a">A <code>b</code></h2><h3></h3>')).toEqual([
      { id: 'a', level: 2, text: 'A b' },
    ])
  })
})

describe('useAutosave', () => {
  it('saves after a delay and when disposed', async () => {
    vi.useFakeTimers()
    const scope = effectScope()
    const state = scope.run(() => useAutosave('start'))
    assert(state)

    state.source.value = 'one'
    await nextTick()
    expect(state.status.value).toBe('saving')
    vi.advanceTimersByTime(500)
    expect(localStorage.getItem(SOURCE_STORAGE_KEY)).toBe('one')

    state.source.value = 'two'
    await nextTick()
    scope.stop()
    expect(localStorage.getItem(SOURCE_STORAGE_KEY)).toBe('two')
  })

  it('reports when storage fails', async () => {
    vi.useFakeTimers()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota')
    })
    const scope = effectScope()
    const state = scope.run(() => useAutosave(''))
    assert(state)

    state.source.value = 'x'
    await nextTick()
    vi.runAllTimers()

    expect(state.status.value).toBe('failed')
    scope.stop()
  })
})

describe('document actions', () => {
  function mountApp(): VueWrapper {
    return mount(App, { attachTo: document.body })
  }

  async function click(app: VueWrapper, label: string): Promise<void> {
    await app.get(`button[aria-label="${label}"]`).trigger('click')
    await flushPromises()
  }

  function source(app: VueWrapper): string {
    return app.get('textarea').element.value
  }

  function drop(type: string, files: File[] = []): void {
    const event = new Event(type, { cancelable: true })
    Object.defineProperty(event, 'dataTransfer', { value: { types: ['Files'], files } })
    window.dispatchEvent(event)
  }

  it('starts a new document, even from preview mode', async () => {
    const app = mountApp()
    const preview = app.findAll('button').find((button) => button.text() === 'Preview')
    assert(preview)
    await preview.trigger('click')

    await click(app, 'New document')

    expect(source(app)).toBe('')
    expect(app.get('[role="status"]').text()).toContain('new document')
  })

  it('downloads Markdown and HTML', async () => {
    const createUrl = vi.fn(() => 'blob:test')
    vi.stubGlobal(
      'URL',
      Object.assign(URL, { createObjectURL: createUrl, revokeObjectURL: vi.fn() }),
    )
    const anchor = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const app = mountApp()

    await click(app, 'Download Markdown')
    await click(app, 'Download HTML')

    expect(anchor).toHaveBeenCalledTimes(2)
    expect(createUrl).toHaveBeenCalledTimes(2)
  })

  it.each([
    [(): Promise<void> => Promise.resolve(), 'copied'],
    [(): Promise<void> => Promise.reject(new Error('denied')), 'blocked'],
  ])('reports the clipboard result', async (writeText, message) => {
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const app = mountApp()

    await click(app, 'Copy HTML')

    expect(app.get('[role="status"]').text()).toContain(message)
  })

  it('prints and opens the file chooser', async () => {
    const print = vi.fn()
    vi.stubGlobal('print', print)
    const choose = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {})
    const app = mountApp()

    await click(app, 'Print or save as PDF')
    await click(app, 'Open file')

    expect(print).toHaveBeenCalledOnce()
    expect(choose).toHaveBeenCalled()
  })

  it('opens a dropped file', async () => {
    const app = mountApp()

    drop('dragenter')
    await nextTick()
    expect(app.text()).toContain('Drop your Markdown file')

    drop('drop', [new File(['# Dropped'], 'a.md')])
    await vi.waitFor(() => {
      expect(source(app)).toBe('# Dropped')
    })
    expect(app.text()).not.toContain('Drop your Markdown file')
  })

  it('explains why a chosen file was rejected', async () => {
    const app = mountApp()
    const input = app.get('input[type="file"]')
    Object.defineProperty(input.element, 'files', { value: [new File(['x'], 'a.png')] })

    await input.trigger('change')
    await flushPromises()

    expect(app.get('[role="status"]').text()).toContain('supported')
  })

  it('scrolls to a heading chosen in the outline', async () => {
    const scroll = vi.fn()
    Element.prototype.scrollIntoView = scroll
    vi.stubGlobal('CSS', { escape: (value: string) => value })
    const app = mountApp()

    await click(app, 'Outline')
    await app.get('nav button').trigger('click')

    expect(scroll).toHaveBeenCalled()
  })
})
