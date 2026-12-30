import { enableAutoUnmount, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import App from '@/App.vue'

enableAutoUnmount(afterEach)

function mountApp(): VueWrapper {
  return mount(App, { attachTo: document.body })
}

async function type(app: VueWrapper, value: string): Promise<HTMLTextAreaElement> {
  const textarea = app.get('textarea')
  await textarea.setValue(value)
  textarea.element.setSelectionRange(value.length, value.length)
  return textarea.element
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
  })

  it('formats the selection from the toolbar', async () => {
    const app = mountApp()
    const textarea = await type(app, 'hi')
    textarea.setSelectionRange(0, 2)

    await app.get('button[aria-label="Bold"]').trigger('click')

    expect(textarea.value).toBe('**hi**')
  })

  it.each([
    ['b', { key: 'b', ctrlKey: true }, 'a**bold text**'],
    ['Tab', { key: 'Tab' }, 'a  '],
  ])('handles the %s shortcut', async (_name, event, expected) => {
    const app = mountApp()
    const textarea = await type(app, 'a')

    await app.get('textarea').trigger('keydown', event)

    expect(textarea.value).toBe(expected)
  })

  it('continues lists on Enter', async () => {
    const app = mountApp()
    const textarea = await type(app, '- a')

    await app.get('textarea').trigger('keydown', { key: 'Enter' })

    expect(textarea.value).toBe('- a\n- ')
  })

  it('lets Tab leave the editor after Escape', async () => {
    const app = mountApp()
    const textarea = await type(app, 'a')

    await app.get('textarea').trigger('keydown', { key: 'Escape' })
    await app.get('textarea').trigger('keydown', { key: 'Tab' })

    expect(textarea.value).toBe('a')
  })

  it('switches view modes', async () => {
    const app = mountApp()
    const preview = app.get('[aria-label="Preview"][tabindex]')
    const button = app.findAll('button').find((item) => item.text() === 'Editor')

    await button?.trigger('click')

    expect(button?.attributes('aria-pressed')).toBe('true')
    expect(preview.isVisible()).toBe(false)
  })

  it('resizes the panes from the keyboard within limits', async () => {
    const separator = mountApp().get('[role="separator"]')

    await separator.trigger('keydown', { key: 'ArrowRight' })
    expect(separator.attributes('aria-valuenow')).toBe('55')

    await separator.trigger('keydown', { key: 'End' })
    await separator.trigger('keydown', { key: 'ArrowRight' })
    expect(separator.attributes('aria-valuenow')).toBe('75')

    await separator.trigger('dblclick')
    expect(separator.attributes('aria-valuenow')).toBe('50')
  })

  it('toggles the theme', async () => {
    const app = mountApp()

    await app.get('button[aria-label="Switch to dark theme"]').trigger('click')
    await nextTick()

    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('shows an empty state and updated statistics', async () => {
    vi.useFakeTimers()
    const app = mountApp()

    await type(app, '')
    vi.runAllTimers()
    await nextTick()

    expect(app.text()).toContain('Nothing to preview yet.')
    expect(app.text()).toContain('Words: 0')
    vi.useRealTimers()
  })
})
