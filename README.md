# Markdown Editor

[![CI](https://github.com/tfevan/markdown-editor/actions/workflows/ci.yml/badge.svg)](https://github.com/tfevan/markdown-editor/actions/workflows/ci.yml)
![Vue 3](https://img.shields.io/badge/Vue-3-42b883)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A fast, private Markdown editor with live preview. Everything runs in the browser: no account, no
server, no tracking.

**Live demo: [md.talhaf.com](https://md.talhaf.com)**

![Markdown Editor screenshot](docs/screenshot.png)

## Features

- Live preview with syntax highlighting, tables and task lists
- Editor, split and preview modes with a resizable divider and scroll sync
- Formatting toolbar, keyboard shortcuts and automatic list continuation
- Auto-save to local storage, with native undo preserved
- Open or drag and drop `.md` files
- Download as Markdown or HTML, copy HTML, print to PDF
- Heading outline, word count and reading time
- Light and dark themes, responsive and keyboard accessible

## Engineering highlights

- **Security:** all rendered HTML passes through DOMPurify. Scripts, forms and inline styles are
  removed, and ids are prefixed to prevent DOM clobbering.
- **Architecture:** pure functions in `utils/`, stateful logic in `composables/`, and thin
  presentational components.
- **Quality:** strict TypeScript, type-aware ESLint, Prettier, unit, component and end-to-end tests
  with coverage thresholds, all enforced in CI.

```
src/
├── components/   UI components
├── composables/  Reusable reactive logic
├── constants/    Static configuration
├── types/        Shared TypeScript types
└── utils/        Framework-independent functions
```

## Getting started

Requires Node.js 24.15+ (or 22.22.2+).

```bash
git clone https://github.com/tfevan/markdown-editor.git
cd markdown-editor
npm install
npm run dev
```

| Script             | Description                                |
| ------------------ | ------------------------------------------ |
| `npm run dev`      | Start the development server               |
| `npm run build`    | Type check and build for production        |
| `npm run check`    | Format, lint, test with coverage and build |
| `npm run test:e2e` | Run the Playwright end-to-end tests        |

Before the first end-to-end run: `npx playwright install chromium`.

## Keyboard shortcuts

| Shortcut     | Action                    |
| ------------ | ------------------------- |
| `Ctrl/⌘ + B` | Bold                      |
| `Ctrl/⌘ + I` | Italic                    |
| `Ctrl/⌘ + K` | Link                      |
| `Ctrl/⌘ + E` | Inline code               |
| `Tab`        | Indent (`Shift` outdents) |
| `Esc`, `Tab` | Leave the editor          |

## Deployment

Every push to `main` is checked, tested and deployed to GitHub Pages by
[the CI workflow](.github/workflows/ci.yml).

## License

[MIT](LICENSE) © Talha Faisal
