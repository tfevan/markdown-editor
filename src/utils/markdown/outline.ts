export interface Heading {
  id: string
  level: number
  text: string
}

/** Lists the headings of rendered (sanitized) HTML. */
export function getOutline(html: string): Heading[] {
  const parsed = new DOMParser().parseFromString(html, 'text/html')

  return Array.from(parsed.querySelectorAll('h1, h2, h3, h4, h5, h6'), (heading) => ({
    id: heading.id,
    level: Number(heading.tagName.slice(1)),
    text: heading.textContent.trim(),
  })).filter((heading) => heading.id && heading.text)
}
