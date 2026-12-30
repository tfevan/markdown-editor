import type { MarkdownIt } from 'markdown-it'

const TASK_MARKER = /^\[([ xX])\]\s+/

/** Renders `- [ ]` and `- [x]` list items as read-only checkboxes. */
export function taskList(md: MarkdownIt): void {
  md.core.ruler.after('inline', 'task_list', (state) => {
    state.tokens.forEach((token, index) => {
      const item = state.tokens[index - 2]
      const first = token.children?.[0]

      if (
        token.type !== 'inline' ||
        item?.type !== 'list_item_open' ||
        state.tokens[index - 1]?.type !== 'paragraph_open' ||
        first?.type !== 'text'
      ) {
        return
      }

      const match = TASK_MARKER.exec(first.content)

      if (!match) {
        return
      }

      const checkbox = new state.Token('html_inline', '', 0)
      const checked = match[1] === ' ' ? '' : ' checked'
      checkbox.content = `<input type="checkbox" disabled${checked}> `

      first.content = first.content.slice(match[0].length)
      token.children?.unshift(checkbox)
      item.attrJoin('class', 'task-list-item')
    })
  })
}
