import DOMPurify from 'dompurify'

const ID_PREFIX = 'user-content-'
const TABLE_ALIGNMENT = /^text-align:\s*(left|center|right);?$/

// A dedicated instance keeps these hooks away from other DOMPurify consumers.
const purifier = DOMPurify(window)

purifier.addHook('uponSanitizeAttribute', (_node, data) => {
  // Inline styles can be used to overlay the UI; only table alignment is kept.
  if (data.attrName === 'style' && !TABLE_ALIGNMENT.test(data.attrValue)) {
    data.keepAttr = false
  }
})

purifier.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'INPUT') {
    if (node.getAttribute('type') === 'checkbox') {
      node.setAttribute('disabled', '')
    } else {
      node.remove()
    }
    return
  }

  if (node.tagName !== 'A') {
    return
  }

  const href = node.getAttribute('href')

  if (href?.startsWith('#')) {
    node.setAttribute('href', `#${ID_PREFIX}${href.slice(1)}`)
    node.removeAttribute('target')
  } else if (href) {
    node.setAttribute('target', '_blank')
    node.setAttribute('rel', 'noopener noreferrer')
  }
})

/** Strips scripts and other unsafe markup from an HTML string. */
export function sanitizeHtml(html: string): string {
  return purifier.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'button', 'textarea', 'select'],
    // Prefixes user ids and names to prevent DOM clobbering.
    SANITIZE_NAMED_PROPS: true,
  })
}
