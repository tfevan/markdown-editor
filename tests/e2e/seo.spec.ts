import { expect, test } from '@playwright/test'

const SITE = 'https://md.talhaf.com'

test('has complete search and social metadata', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle(/Markdown Editor/)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}/`)
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    `${SITE}/og-image.png`,
  )

  const jsonLd = await page.locator('script[type="application/ld+json"]').textContent()
  expect(JSON.parse(jsonLd ?? '')).toMatchObject({ '@type': 'WebApplication' })
})

test('serves every SEO asset', async ({ request }) => {
  const paths = [
    '/sitemap.xml',
    '/robots.txt',
    '/site.webmanifest',
    '/og-image.png',
    '/favicon.ico',
    '/favicon.svg',
    '/apple-touch-icon.png',
    '/icon-192.png',
    '/icon-512.png',
  ]

  for (const path of paths) {
    const response = await request.get(path)

    expect(response.ok(), path).toBe(true)
    // A missing file would fall back to index.html.
    expect(response.headers()['content-type'], path).not.toContain('text/html')
  }
})
