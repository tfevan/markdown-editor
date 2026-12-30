import type { MarkdownIt } from 'markdown-it'
import { slugify } from '../slugify'

/** Adds unique ids to headings so they can be linked to. */
export function headingAnchors(md: MarkdownIt): void {
  md.core.ruler.push('heading_anchors', (state) => {
    const used = new Set<string>()

    state.tokens.forEach((token, index) => {
      if (token.type !== 'heading_open') {
        return
      }

      const text = (state.tokens[index + 1]?.children ?? [])
        .filter((child) => child.type === 'text' || child.type === 'code_inline')
        .map((child) => child.content)
        .join('')
      const base = slugify(text) || 'section'
      let slug = base

      for (let suffix = 1; used.has(slug); suffix++) {
        slug = `${base}-${String(suffix)}`
      }

      used.add(slug)
      token.attrSet('id', slug)
    })
  })
}
