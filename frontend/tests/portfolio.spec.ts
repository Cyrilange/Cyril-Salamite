import { expect, test } from '@playwright/test'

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
  await expect(navigation).toHaveAttribute('data-placed', 'true')
  const sections = [
    { name: 'About', hash: '#about' },
    { name: 'Experience', hash: '#experience' },
    { name: 'Projects', hash: '#projects' },
  ]

  for (const { name, hash } of sections) {
    await navigation.getByRole('link', { name, exact: true }).click()
    await expect(page).toHaveURL(`./${hash}`)
    await expect(page.locator(hash)).toBeInViewport()
    await expect(navigation.getByRole('link', { name, exact: true })).toHaveAttribute('aria-current', 'location')
    await page.getByRole('link', { name: 'Back to map' }).click()
    await expect(page).toHaveURL('./#map')
    await expect(page.getByRole('heading', { name: 'Cyril Salamite' })).toBeInViewport()
  }
})

test('fills the first screen with the map and its menu stops', async ({ page }) => {
  await page.goto('./')
  const kart = page.locator('[data-kart-scene]')
  await expect(kart).toHaveAttribute('data-status', 'ready')
  await expect(kart).toBeInViewport({ ratio: 0.99 })
  const bounds = await kart.boundingBox()
  const viewport = page.viewportSize()
  expect(bounds?.width).toBe(viewport?.width)
  expect(bounds?.height).toBe(viewport?.height)

  const navigation = page.getByRole('navigation', { name: 'Portfolio' })
  await expect(navigation).toHaveAttribute('data-placed', 'true')
  for (const link of await navigation.getByRole('link').all()) {
    await expect(link).toBeInViewport({ ratio: 1 })
  }
})

test('opens the selected section when the kart arrives', async ({ page }) => {
  await page.goto('./')
  const kart = page.locator('[data-kart-scene]')
  await expect(kart).toHaveAttribute('data-stop', 'start')

  await page.evaluate(() => {
    window.addEventListener('hashchange', () => {
      const kart = document.querySelector<HTMLElement>('[data-kart-scene]')
      if (kart) document.body.dataset.stopOnNavigation = kart.dataset.stop
    }, { once: true })
  })

  const navigation = page.getByRole('navigation', { name: 'Portfolio' })
  await expect(navigation).toHaveAttribute('data-placed', 'true')
  await navigation.getByRole('link', { name: 'Projects', exact: true }).click()
  await expect(page.getByRole('status')).toHaveText('Driving to Projects')
  await expect(kart).toHaveAttribute('data-stop', 'projects')
  await expect(page).toHaveURL('./#projects')
  await expect(page.locator('body')).toHaveAttribute('data-stop-on-navigation', 'projects')
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeFocused()
})

test('opens a stop from the keyboard with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  const navigation = page.getByRole('navigation', { name: 'Portfolio' })
  await expect(navigation).toHaveAttribute('data-placed', 'true')
  await navigation.getByRole('link', { name: 'Experience', exact: true }).press('Enter')
  await expect(page).toHaveURL('./#experience')
  await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeFocused()
  await expect(page.locator('[data-kart-scene]')).toHaveAttribute('data-stop', 'experience')
})

test('keeps the portfolio navigable when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null })
  })
  await page.goto('./')
  await expect(page.locator('[data-kart-scene]')).toHaveAttribute('data-status', 'unavailable')
  await expect(page.locator('[data-kart-scene]')).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Cyril Salamite' })).toBeVisible()
  await page.getByRole('navigation', { name: 'Portfolio' }).getByRole('link', { name: 'Projects' }).click()
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeInViewport()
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
