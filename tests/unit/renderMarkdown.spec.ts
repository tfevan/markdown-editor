import { describe, expect, it } from 'vitest'
import { renderMarkdown } from '@/utils/markdown/renderMarkdown'

function render(source: string): HTMLElement {
  const container = document.createElement('div')
  container.innerHTML = renderMarkdown(source)
  return container
}

describe('renderMarkdown', () => {
  it('renders basic formatting', () => {
    const output = render('# Title\n\nSome **bold** text')

    expect(output.querySelector('h1')?.textContent).toBe('Title')
    expect(output.querySelector('strong')?.textContent).toBe('bold')
  })

  it('keeps table alignment', () => {
    const output = render('| A |\n| --: |\n| 1 |')

    expect(output.querySelector('td')?.getAttribute('style')).toBe('text-align:right')
  })

  describe('headings', () => {
    it('creates unique ids, including for non-Latin text', () => {
      const output = render('# Intro\n# Intro\n# বাংলা শিরোনাম\n# !!!')
      const ids = [...output.querySelectorAll('h1')].map((heading) => heading.id)

      expect(ids).toEqual([
        'user-content-intro',
        'user-content-intro-1',
        'user-content-বাংলা-শিরোনাম',
        'user-content-section',
      ])
    })

    it('points in-page links at the prefixed id', () => {
      const link = render('[go](#intro)').querySelector('a')

      expect(link?.getAttribute('href')).toBe('#user-content-intro')
      expect(link?.hasAttribute('target')).toBe(false)
    })
  })

  describe('task lists', () => {
    it('renders read-only checkboxes', () => {
      const boxes = render('- [x] done\n- [ ] todo').querySelectorAll('input')

      expect([...boxes].map((box) => box.checked)).toEqual([true, false])
      expect([...boxes].every((box) => box.disabled)).toBe(true)
    })

    it('leaves ordinary text alone', () => {
      expect(render('[ ] not a list').querySelector('input')).toBeNull()
      expect(render('- plain item').querySelector('input')).toBeNull()
    })
  })

  describe('code blocks', () => {
    it('highlights known languages', () => {
      const code = render('```ts\nconst a = 1\n```').querySelector('code')

      expect(code?.classList).toContain('hljs')
      expect(code?.querySelector('.hljs-keyword')?.textContent).toBe('const')
    })

    it('escapes unknown languages', () => {
      const output = render('```nope\n<b>x</b>\n```')

      expect(output.querySelector('b')).toBeNull()
      expect(output.querySelector('code')?.textContent).toContain('<b>x</b>')
    })
  })

  describe('security', () => {
    it.each([
      '<script>alert(1)</script>',
      '<img src="x" onerror="alert(1)">',
      '<a href="javascript:alert(1)">x</a>',
      '<iframe src="https://example.com"></iframe>',
      '<form action="/steal"><button>go</button></form>',
      '<style>body { display: none }</style>',
      '<div style="position:fixed;inset:0">overlay</div>',
      '<input type="password">',
    ])('neutralizes %s', (payload) => {
      const output = renderMarkdown(payload)

      expect(output).not.toMatch(
        /<script|<iframe|<form|<button|<style|onerror|javascript:|position:fixed|password/i,
      )
    })

    it('opens external links safely', () => {
      const link = render('[site](https://example.com)').querySelector('a')

      expect(link?.target).toBe('_blank')
      expect(link?.rel).toBe('noopener noreferrer')
    })
  })
})
