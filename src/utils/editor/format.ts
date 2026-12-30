import type { FormatCommand, Selection, TextEdit } from '@/types/editor'

const INDENT = '  '
const LIST_ITEM = /^(\s*)(?:([-*+]) (\[[ xX]\] )?|(\d+)\. )(.*)$/

/** Returns the start and end offsets of the lines touched by a selection. */
function lineRange({ text, start, end }: Selection): [number, number] {
  const from = text.slice(0, start).lastIndexOf('\n') + 1
  const last = end > start && text[end - 1] === '\n' ? end - 1 : end
  const next = text.indexOf('\n', last)

  return [from, next === -1 ? text.length : next]
}

function replaceLines(
  selection: Selection,
  transform: (line: string, index: number) => string,
): TextEdit {
  const [from, to] = lineRange(selection)
  const insert = selection.text.slice(from, to).split('\n').map(transform).join('\n')
  const end = from + insert.length
  const collapsed = selection.start === selection.end

  return { from, to, insert, selectionStart: collapsed ? end : from, selectionEnd: end }
}

/** Adds the prefix to every selected line, or removes it if they all have it. */
function toggleLinePrefix(selection: Selection, prefix: (index: number) => string): TextEdit {
  const [from, to] = lineRange(selection)
  const lines = selection.text.slice(from, to).split('\n')
  const applied = lines.every((line, index) => line.startsWith(prefix(index)))

  return replaceLines(selection, (line, index) =>
    applied ? line.slice(prefix(index).length) : prefix(index) + line,
  )
}

function wrap(
  { text, start, end }: Selection,
  before: string,
  after: string,
  placeholder: string,
): TextEdit {
  const selected = text.slice(start, end)
  const isWrapped =
    text.slice(start - before.length, start) === before &&
    text.slice(end, end + after.length) === after

  if (isWrapped) {
    const from = start - before.length

    return {
      from,
      to: end + after.length,
      insert: selected,
      selectionStart: from,
      selectionEnd: from + selected.length,
    }
  }

  const content = selected || placeholder
  const selectionStart = start + before.length

  return {
    from: start,
    to: end,
    insert: before + content + after,
    selectionStart,
    selectionEnd: selectionStart + content.length,
  }
}

/** Inserts a block on its own lines, selecting the given part of it. */
function insertBlock(
  { text, start, end }: Selection,
  head: string,
  body: string,
  tail: string,
): TextEdit {
  const lead = start === 0 || text[start - 1] === '\n' ? '' : '\n'
  const trail = end === text.length || text[end] === '\n' ? '' : '\n'
  const selectionStart = start + lead.length + head.length

  return {
    from: start,
    to: end,
    insert: lead + head + body + tail + trail,
    selectionStart,
    selectionEnd: selectionStart + body.length,
  }
}

const commands: Record<FormatCommand, (selection: Selection) => TextEdit> = {
  heading: (selection) =>
    replaceLines(selection, (line) => {
      const level = /^#{1,6}(?= )/.exec(line)?.[0].length ?? 0
      const content = line.slice(level ? level + 1 : 0)

      return level >= 3 ? content : `${'#'.repeat(level + 1)} ${content}`
    }),
  bold: (selection) => wrap(selection, '**', '**', 'bold text'),
  italic: (selection) => wrap(selection, '_', '_', 'italic text'),
  strikethrough: (selection) => wrap(selection, '~~', '~~', 'struck text'),
  inlineCode: (selection) => wrap(selection, '`', '`', 'code'),
  link: (selection) => wrap(selection, '[', '](https://)', 'link text'),
  image: (selection) => wrap(selection, '![', '](https://)', 'alt text'),
  codeBlock: (selection) =>
    insertBlock(
      selection,
      '```\n',
      selection.text.slice(selection.start, selection.end) || 'code',
      '\n```',
    ),
  quote: (selection) => toggleLinePrefix(selection, () => '> '),
  bulletList: (selection) => toggleLinePrefix(selection, () => '- '),
  numberedList: (selection) => toggleLinePrefix(selection, (index) => `${String(index + 1)}. `),
  taskList: (selection) => toggleLinePrefix(selection, () => '- [ ] '),
  table: (selection) =>
    insertBlock(selection, '| ', 'Column', ' | Column |\n| ------ | ------ |\n| Cell | Cell |'),
}

export function formatSelection(command: FormatCommand, selection: Selection): TextEdit {
  return commands[command](selection)
}

/** Indents the selected lines, or inserts spaces at the cursor. */
export function indent(selection: Selection): TextEdit {
  const { start, end } = selection

  if (start === end) {
    const cursor = start + INDENT.length
    return { from: start, to: end, insert: INDENT, selectionStart: cursor, selectionEnd: cursor }
  }

  return replaceLines(selection, (line) => INDENT + line)
}

export function outdent(selection: Selection): TextEdit {
  return replaceLines(selection, (line) => line.replace(/^ {1,2}/, ''))
}

/**
 * Continues a list when Enter is pressed, or ends it on an empty item.
 * Returns null when the default Enter behaviour should apply.
 */
export function continueList({ text, start, end }: Selection): TextEdit | null {
  const from = text.slice(0, start).lastIndexOf('\n') + 1
  const match = LIST_ITEM.exec(text.slice(from, start))

  if (start !== end || !match) {
    return null
  }

  const [, spaces = '', bullet, task, number, content] = match

  if (!content) {
    return { from, to: start, insert: '', selectionStart: from, selectionEnd: from }
  }

  const marker = bullet ? `${bullet} ${task ? '[ ] ' : ''}` : `${String(Number(number) + 1)}. `
  const insert = `\n${spaces}${marker}`
  const cursor = start + insert.length

  return { from: start, to: end, insert, selectionStart: cursor, selectionEnd: cursor }
}
