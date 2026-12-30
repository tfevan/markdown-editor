import { createRenderer } from './createRenderer'
import { sanitizeHtml } from './sanitize'

const renderer = createRenderer()

/** Converts Markdown into HTML that is safe to inject into the DOM. */
export function renderMarkdown(source: string): string {
  return sanitizeHtml(renderer.render(source))
}
