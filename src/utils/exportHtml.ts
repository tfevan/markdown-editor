const STYLES = `
body { max-width: 46rem; margin: 2rem auto; padding: 0 1rem; font: 16px/1.7 system-ui, sans-serif; color: #1e293b; }
pre { overflow-x: auto; padding: 1rem; border-radius: 8px; background: #f1f5f9; }
code { font-family: ui-monospace, monospace; }
table { border-collapse: collapse; }
th, td { border: 1px solid #cbd5e1; padding: 0.4rem 0.8rem; }
blockquote { margin-left: 0; padding-left: 1rem; border-left: 4px solid #cbd5e1; }
img { max-width: 100%; }
`

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Wraps already sanitized HTML in a standalone document. */
export function buildHtmlDocument(title: string, body: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<style>${STYLES}</style>
</head>
<body>
${body}
</body>
</html>
`
}
