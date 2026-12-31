import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('renders a live preview and restores it after a reload', async ({ page }) => {
  const editor = page.getByRole('textbox', { name: 'Markdown source' })

  await editor.fill('# Persisted title')
  await expect(page.getByRole('heading', { name: 'Persisted title' })).toBeVisible()

  await page.reload()
  await expect(editor).toHaveValue('# Persisted title')
})

test('formats text and supports undo', async ({ page }) => {
  const editor = page.getByRole('textbox', { name: 'Markdown source' })

  await editor.fill('hello')
  await editor.selectText()
  await page.getByRole('button', { name: 'Bold', exact: true }).click()
  await expect(editor).toHaveValue('**hello**')

  await editor.press('ControlOrMeta+z')
  await expect(editor).toHaveValue('hello')
})

test('opens a file and downloads it as HTML', async ({ page }) => {
  await page.locator('input[type="file"]').setInputFiles({
    name: 'notes.md',
    mimeType: 'text/markdown',
    buffer: Buffer.from('# My notes\r\n\r\nFirst line'),
  })
  await expect(page.getByRole('heading', { name: 'My notes' })).toBeVisible()

  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download HTML' }).click()
  const file = await download

  expect(file.suggestedFilename()).toBe('my-notes.html')
  expect(await readFile(await file.path(), 'utf8')).toContain('<p>First line</p>')
})

test('lists headings in the outline', async ({ page }) => {
  await page.getByRole('button', { name: 'Outline' }).click()
  const outline = page.getByRole('navigation', { name: 'Outline' })

  await outline.getByRole('button', { name: 'Table' }).click()

  await expect(
    page.getByRole('region', { name: 'Preview' }).getByRole('heading', { name: 'Table' }),
  ).toBeInViewport()
})

test('does not run injected scripts', async ({ page }) => {
  const dialogs: string[] = []
  page.on('dialog', (dialog) => {
    dialogs.push(dialog.message())
    void dialog.dismiss()
  })

  await page
    .getByRole('textbox', { name: 'Markdown source' })
    .fill('<img src="x" onerror="alert(1)">\n\nsafe')

  const preview = page.getByRole('region', { name: 'Preview' })
  await expect(preview.getByText('safe')).toBeVisible()
  await expect(preview.locator('img')).not.toHaveAttribute('onerror')
  expect(dialogs).toEqual([])
})
