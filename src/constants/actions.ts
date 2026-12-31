export type DocumentAction = 'new' | 'open' | 'saveMarkdown' | 'exportHtml' | 'copyHtml' | 'print'

export const DOCUMENT_ACTIONS: readonly { id: DocumentAction; label: string; icon: string }[] = [
  { id: 'new', label: 'New document', icon: 'M6 3h8l4 4v14H6zM12 10v7M8.5 13.5h7' },
  { id: 'open', label: 'Open file', icon: 'M3 6h6l2 2h10v11H3z' },
  { id: 'saveMarkdown', label: 'Download Markdown', icon: 'M12 4v11M7 11l5 5 5-5M5 20h14' },
  { id: 'exportHtml', label: 'Download HTML', icon: 'M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14' },
  { id: 'copyHtml', label: 'Copy HTML', icon: 'M9 9h11v11H9zM5 15H4V4h11v1' },
  {
    id: 'print',
    label: 'Print or save as PDF',
    icon: 'M7 8V3h10v5M7 17H4v-7h16v7h-3M7 14h10v7H7z',
  },
]
