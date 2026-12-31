export const MAX_FILE_BYTES = 1024 * 1024
export const ACCEPTED_EXTENSIONS = ['.md', '.markdown', '.txt'] as const

/** Reads a Markdown file, rejecting unsupported or oversized ones. */
export async function readMarkdownFile(file: File): Promise<string> {
  const name = file.name.toLowerCase()

  if (!ACCEPTED_EXTENSIONS.some((extension) => name.endsWith(extension))) {
    throw new Error('Only .md, .markdown and .txt files are supported.')
  }

  if (file.size > MAX_FILE_BYTES) {
    throw new Error('The file is larger than 1 MB.')
  }

  return (await file.text()).replace(/\r\n?/g, '\n')
}

/** Builds a safe file name from the first heading of the document. */
export function toFileName(source: string, extension: 'md' | 'html'): string {
  const title = /^#\s+(.+)$/m.exec(source)?.[1] ?? ''
  const slug = title
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)

  return `${slug || 'document'}.${extension}`
}

export function downloadFile(name: string, content: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }))
  const link = document.createElement('a')

  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}
