import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ contentType: 'text/css', body: '' }),
  )
})

test('loads the production site and its favicon', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))

  const response = await page.goto('./')
  expect(response?.ok()).toBe(true)
  await expect(page).toHaveTitle('Cyril Salamite Portfolio')
  await expect(page.getByRole('heading', { level: 1, name: 'Cyril Salamite' })).toBeVisible()
  expect(errors).toEqual([])

  const favicon = page.locator('link[rel="icon"]')
  await expect(favicon).toHaveAttribute('href', '/Cyril-Salamite/favicon.png')
  const image = await page.request.get(new URL('/Cyril-Salamite/favicon.png', page.url()).href)
  expect(image.ok()).toBe(true)
  expect(image.headers()['content-type']).toContain('image/png')
})

test('navigates to each section on the portfolio page', async ({ page }) => {
  await page.goto('./')
  const navigation = page.getByRole('navigation', { name: 'Portfolio' })
  const sections = [
    { name: 'About', hash: '#about' },
    { name: 'Work Experience', hash: '#experience' },
    { name: 'Projects', hash: '#projects' },
  ]

  for (const { name, hash } of sections) {
    await navigation.getByRole('link', { name, exact: true }).click()
    await expect(page).toHaveURL(`./${hash}`)
    await expect(page.locator(hash)).toBeInViewport()
  }
})

test('opens a bookmarked section directly', async ({ page }) => {
  await page.goto('./#projects')
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeInViewport()
})

test('shows the data analyst role and links to the two new projects', async ({ page }) => {
  await page.goto('./')

  const role = page.getByRole('heading', { name: 'Data Analyst', exact: true })
  await expect(role).toBeVisible()
  await expect(page.getByText('Venty', { exact: true })).toBeVisible()
  await expect(page.getByText('Nov 16, 2026 – Present', { exact: true })).toBeVisible()
  await expect(page.getByText(/automate data processing and reporting.*local.*AI APIs/)).toBeVisible()

  await expect(page.getByRole('link', { name: /^RAG Against the Machine/ })).toHaveAttribute(
    'href', 'https://github.com/Cyrilange/RAG-against-the-machine',
  )
  await expect(page.getByRole('link', { name: /^TokenZswap/ })).toHaveAttribute(
    'href', 'https://github.com/Cyrilange/TokenZswap',
  )
})

test('exposes the contact links in the footer', async ({ page }) => {
  await page.goto('./')
  const footer = page.getByRole('contentinfo')

  await expect(footer.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
    'href', 'https://www.linkedin.com/in/cyril-salamite/',
  )
  await expect(footer.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href', 'https://github.com/Cyrilange',
  )
  await expect(footer.getByRole('link', { name: 'Email' })).toHaveAttribute('href', /^mailto:.+@.+$/)
})
