import MarkdownIt, { type MarkdownIt as Renderer } from 'markdown-it'
import { highlightCode } from './highlight'
import { headingAnchors } from './plugins/headingAnchors'
import { taskList } from './plugins/taskList'

/** Builds a configured markdown-it instance. */
export function createRenderer(): Renderer {
  // Raw HTML is allowed here because every result is sanitized afterwards.
  return new MarkdownIt({
    html: true,
    linkify: true,
    typographer: true,
    highlight: highlightCode,
  })
    .use(headingAnchors)
    .use(taskList)
}
