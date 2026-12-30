import type { TextEdit } from '@/types/editor'

/** Applies an edit to a textarea while keeping the native undo history. */
export function applyEdit(textarea: HTMLTextAreaElement, edit: TextEdit): void {
  textarea.focus()
  textarea.setSelectionRange(edit.from, edit.to)

  // execCommand is deprecated, but it is still the only way to preserve undo.
  /* eslint-disable @typescript-eslint/no-deprecated */
  const inserted =
    typeof document.execCommand === 'function' &&
    (edit.insert
      ? document.execCommand('insertText', false, edit.insert)
      : document.execCommand('delete'))
  /* eslint-enable @typescript-eslint/no-deprecated */

  if (!inserted) {
    textarea.setRangeText(edit.insert, edit.from, edit.to)
    textarea.dispatchEvent(new Event('input', { bubbles: true }))
  }

  textarea.setSelectionRange(edit.selectionStart, edit.selectionEnd)
}
