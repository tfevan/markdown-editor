import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import css from 'highlight.js/lib/languages/css'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import markdown from 'highlight.js/lib/languages/markdown'
import php from 'highlight.js/lib/languages/php'
import python from 'highlight.js/lib/languages/python'
import sql from 'highlight.js/lib/languages/sql'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'
import yaml from 'highlight.js/lib/languages/yaml'

// Languages are registered one by one to keep the bundle small.
const languages = { bash, css, javascript, json, markdown, php, python, sql, typescript, xml, yaml }

for (const [name, definition] of Object.entries(languages)) {
  hljs.registerLanguage(name, definition)
}

/** Returns highlighted markup, or an empty string to use the default escaping. */
export function highlightCode(code: string, language: string): string {
  if (!language || !hljs.getLanguage(language)) {
    return ''
  }

  const { value } = hljs.highlight(code, { language, ignoreIllegals: true })

  // The language is a registered name or alias, so it is safe to interpolate.
  return `<pre><code class="hljs language-${language.toLowerCase()}">${value}</code></pre>`
}
