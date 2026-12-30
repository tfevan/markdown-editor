import { describe, expect, it } from 'vitest'
import type { FormatCommand, Selection, TextEdit } from '@/types/editor'
import { continueList, formatSelection, indent, outdent } from '@/utils/editor/format'

/** Builds a selection from text where « and » mark its bounds. */
function select(marked: string): Selection {
  const start = marked.indexOf('«')
  const end = marked.indexOf('»') - 1

  return { text: marked.replace(/[«»]/g, ''), start, end }
}

function apply({ text }: Selection, { from, to, insert }: TextEdit): string {
  return text.slice(0, from) + insert + text.slice(to)
}

function format(command: FormatCommand, marked: string): string {
  const selection = select(marked)
  return apply(selection, formatSelection(command, selection))
}

describe('formatSelection', () => {
  it.each<[FormatCommand, string, string]>([
    ['bold', 'a «b» c', 'a **b** c'],
    ['bold', 'a **«b»** c', 'a b c'],
    ['italic', '«»', '_italic text_'],
    ['strikethrough', '«x»', '~~x~~'],
    ['inlineCode', '«x»', '`x`'],
    ['link', '«site»', '[site](https://)'],
    ['image', '«logo»', '![logo](https://)'],
    ['heading', 'Ti«»tle', '# Title'],
    ['heading', '## Ti«»tle', '### Title'],
    ['heading', '### Ti«»tle', 'Title'],
    ['quote', '«one\ntwo»', '> one\n> two'],
    ['quote', '«> one»', 'one'],
    ['bulletList', '«a\nb\n»c', '- a\n- b\nc'],
    ['numberedList', '«a\nb»', '1. a\n2. b'],
    ['taskList', 'a«»', '- [ ] a'],
    ['codeBlock', 'run «x» now', 'run \n```\nx\n```\n now'],
  ])('%s turns %j into %j', (command, input, output) => {
    expect(format(command, input)).toBe(output)
  })

  it('inserts a table with its first cell selected', () => {
    const selection = select('«»')
    const edit = formatSelection('table', selection)
    const result = apply(selection, edit)

    expect(result).toContain('| ------ | ------ |')
    expect(result.slice(edit.selectionStart, edit.selectionEnd)).toBe('Column')
  })
})

describe('indentation', () => {
  it('inserts spaces at the cursor', () => {
    const selection = select('a«»')
    expect(apply(selection, indent(selection))).toBe('a  ')
  })

  it('indents and outdents selected lines', () => {
    const lines = select('«a\nb»')
    const indented = select('«  a\n b»')

    expect(apply(lines, indent(lines))).toBe('  a\n  b')
    expect(apply(indented, outdent(indented))).toBe('a\nb')
  })
})

describe('continueList', () => {
  it.each([
    ['- a«»', '- a\n- '],
    ['  * a«»', '  * a\n  * '],
    ['- [x] a«»', '- [x] a\n- [ ] '],
    ['9. a«»', '9. a\n10. '],
    ['- «»', ''],
  ])('turns %j into %j', (input, output) => {
    const selection = select(input)
    const edit = continueList(selection)

    expect(edit && apply(selection, edit)).toBe(output)
  })

  it('ignores ordinary lines and ranges', () => {
    expect(continueList(select('text«»'))).toBeNull()
    expect(continueList(select('- «a»'))).toBeNull()
  })
})
