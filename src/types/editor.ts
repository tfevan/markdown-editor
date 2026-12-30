export type ViewMode = 'editor' | 'split' | 'preview'

export type Theme = 'light' | 'dark'

export type FormatCommand =
  | 'heading'
  | 'bold'
  | 'italic'
  | 'strikethrough'
  | 'link'
  | 'image'
  | 'inlineCode'
  | 'codeBlock'
  | 'quote'
  | 'bulletList'
  | 'numberedList'
  | 'taskList'
  | 'table'

/** A single text replacement and the selection to restore afterwards. */
export interface TextEdit {
  from: number
  to: number
  insert: string
  selectionStart: number
  selectionEnd: number
}

export interface Selection {
  text: string
  start: number
  end: number
}
