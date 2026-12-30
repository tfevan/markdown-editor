import type { FormatCommand } from '@/types/editor'

export interface ToolbarAction {
  command: FormatCommand
  label: string
  /** SVG path data drawn on a 24×24 stroked canvas. */
  icon: string
  /** Key that triggers the command together with Ctrl or ⌘. */
  shortcut?: string
}

export const TOOLBAR_GROUPS: readonly (readonly ToolbarAction[])[] = [
  [
    { command: 'heading', label: 'Heading', icon: 'M6 5v14M18 5v14M6 12h12' },
    {
      command: 'bold',
      label: 'Bold',
      icon: 'M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z',
      shortcut: 'b',
    },
    { command: 'italic', label: 'Italic', icon: 'M11 5h6M7 19h6M14 5l-4 14', shortcut: 'i' },
    {
      command: 'strikethrough',
      label: 'Strikethrough',
      icon: 'M4 12h16M16 7c-1-3-8-3-8 1M8 17c1 3 8 3 8-1',
    },
  ],
  [
    {
      command: 'link',
      label: 'Link',
      icon: 'M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1',
      shortcut: 'k',
    },
    { command: 'image', label: 'Image', icon: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01' },
    {
      command: 'inlineCode',
      label: 'Inline code',
      icon: 'M9 8l-4 4 4 4M15 8l4 4-4 4',
      shortcut: 'e',
    },
    { command: 'codeBlock', label: 'Code block', icon: 'M4 4h16v16H4zM10 9l-3 3 3 3M14 9l3 3-3 3' },
  ],
  [
    { command: 'quote', label: 'Quote', icon: 'M5 5v14M10 8h9M10 12h9M10 16h6' },
    {
      command: 'bulletList',
      label: 'Bulleted list',
      icon: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
    },
    {
      command: 'numberedList',
      label: 'Numbered list',
      icon: 'M10 6h10M10 12h10M10 18h10M4 5l1-1v5M3.5 15h2l-2 4h2',
    },
    { command: 'taskList', label: 'Task list', icon: 'M3 6l2 2 3-4M3 17l2 2 3-4M11 6h9M11 17h9' },
    { command: 'table', label: 'Table', icon: 'M4 5h16v14H4zM4 10h16M10 10v9' },
  ],
]

export const SHORTCUTS: ReadonlyMap<string, FormatCommand> = new Map(
  TOOLBAR_GROUPS.flat().flatMap(({ shortcut, command }) =>
    shortcut ? [[shortcut, command] as const] : [],
  ),
)
