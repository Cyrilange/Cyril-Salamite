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

test('keeps the normal portfolio and its contact link accessible before opening the kart', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByText(/^I help you automate reporting/)).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)

  const navigation = page.getByRole('navigation', { name: 'Main' })
  await navigation.getByRole('link', { name: 'Work' }).click()
  await expect(page).toHaveURL('./#projects')
  await expect(page.getByRole('heading', { name: 'Selected projects' })).toBeInViewport()
  await navigation.getByRole('link', { name: 'Contact' }).click()
  await expect(page).toHaveURL('./#contact')
  await expect(page.getByRole('link', { name: 'Email me' })).toBeInViewport()
})

test('fills the screen in kart mode and keeps its controls usable at 320 pixels', async ({ page }, testInfo) => {
  if (testInfo.project.name === 'mobile') await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('./')
  const entry = page.getByRole('link', { name: 'Explore by kart' })
  await expect(entry).toBeInViewport({ ratio: 1 })
  await expect(entry).toHaveAttribute('href', '#map')
  await expect(entry.locator('svg[data-icon="share"]')).toBeInViewport({ ratio: 1 })
  await expect(entry.locator('img')).toHaveJSProperty('complete', true)
  expect(await entry.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
  await entry.click()

  const mode = page.getByRole('dialog', { name: 'Explore the portfolio by kart' })
  const kart = mode.locator('[data-kart-scene]')
  await expect(kart).toHaveAttribute('data-status', 'ready')
  await expect(kart).toHaveAttribute('data-kart-model', 'ready')
  await expect(kart).toBeInViewport({ ratio: 0.99 })
  const bounds = await kart.boundingBox()
  const viewport = page.viewportSize()
  expect(bounds?.width).toBe(viewport?.width)
  expect(bounds?.height).toBe(viewport?.height)

  const controls = mode.getByRole('navigation', { name: 'Kart destinations' })
  await expect(controls.getByRole('button')).toHaveCount(4)
  for (const button of await controls.getByRole('button').all()) {
    await expect(button).toBeInViewport({ ratio: 1 })
    expect((await button.boundingBox())?.height).toBeGreaterThanOrEqual(44)
  }
  await expect(mode.getByRole('button', { name: 'Return to Portfolio' })).toBeInViewport()
})

test('drives to Experience and meets the guide inside the same kart mode', async ({ page }) => {
  await page.goto('./#map')
  const mode = page.getByRole('dialog', { name: 'Explore the portfolio by kart' })
  const kart = mode.locator('[data-kart-scene]')
  await expect(kart).toHaveAttribute('data-stop', 'start')
  await expect(kart).toHaveAttribute('data-guide-model', 'ready')

  await mode.getByRole('button', { name: 'Experience', exact: true }).click()
  await expect(mode.getByRole('status')).toHaveText('Driving to Experience')
  await expect(mode.getByRole('heading', { name: 'Experience', exact: true })).toHaveCount(0)
  await expect(kart).toHaveAttribute('data-stop', 'experience')
  await expect(kart).toHaveAttribute('data-guide', 'presenting')
  await expect(page).toHaveURL('./#map')
  const panel = mode.getByRole('complementary', { name: 'Experience' })
  await expect(panel).toHaveAttribute('data-roadside', '')
  await expect(panel.getByRole('heading', { name: 'Experience', exact: true })).toBeFocused()
  await expect(panel.getByText('Venty', { exact: true })).toBeVisible()
  await expect(mode.getByRole('button', { name: 'Return to Portfolio' })).toBeVisible()

  await panel.getByRole('button', { name: 'Back to circuit' }).click()
  await expect(panel).toBeHidden()
  await expect(kart).not.toHaveAttribute('data-guide', /.+/)
  await expect(mode.getByRole('button', { name: 'Experience', exact: true })).toBeFocused()
  await expect(page).toHaveURL('./#map')
  await expect(kart).toHaveAttribute('data-stop', 'experience')
  await mode.getByRole('button', { name: 'Return to Portfolio' }).click()
  await expect(mode).toHaveCount(0)
  await expect(page).toHaveURL('./#top')
})

test('can reach a project if the new racer asset is unavailable', async ({ page }) => {
  await page.route('**/assets/kart-racer-*.glb', (route) => route.abort())
  const failedModel = page.waitForEvent('requestfailed', (request) => request.url().includes('kart-racer-'))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./#map')
  await failedModel
  const mode = page.getByRole('dialog')
  await expect(mode.locator('[data-kart-scene]')).toHaveAttribute('data-status', 'ready')
  await expect(mode.locator('[data-kart-scene]')).toHaveAttribute('data-kart-model', 'fallback')
  await mode.getByRole('button', { name: 'Projects', exact: true }).click()
  const sign = mode.getByRole('complementary', { name: 'Selected projects' })
  await expect(sign.getByRole('link', { name: 'RAG Against the Machine' })).toBeInViewport()
})

test('keeps the circuit visible while reading the About sign at 320 pixels', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./#map')
  const mode = page.getByRole('dialog', { name: 'Explore the portfolio by kart' })
  const kart = mode.locator('[data-kart-scene]')
  await expect(kart).toHaveAttribute('data-status', 'ready')

  await mode.getByRole('button', { name: 'About', exact: true }).click()
  const sign = mode.getByRole('complementary', { name: 'About' })
  await expect(sign).toBeInViewport({ ratio: 0.99 })
  await expect(sign.getByText(/^I work as a data analyst at Venty/)).toBeInViewport()
  await sign.getByRole('group', { name: 'About' }).focus()
  await page.keyboard.press('End')
  await expect(sign.getByText(/^I studied software engineering/)).toBeInViewport()
  await expect(kart).toHaveAttribute('data-guide', 'presenting')
  await expect(kart).toBeInViewport({ ratio: 0.99 })
  await expect(mode.getByRole('button', { name: 'Projects', exact: true })).toBeInViewport()
})

test('opens contact in kart mode with reduced motion and returns to the circuit with Escape', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./#map')
  const mode = page.getByRole('dialog', { name: 'Explore the portfolio by kart' })
  const kart = mode.locator('[data-kart-scene]')
  await expect(kart).toHaveAttribute('data-status', 'ready')
  await mode.getByRole('button', { name: 'Contact', exact: true }).press('Enter')
  const contact = mode.getByRole('complementary', { name: 'Let’s work together' })
  await expect(contact.getByRole('link', { name: 'Email me' })).toHaveAttribute('href', /^mailto:.+@.+$/)
  await expect(kart).toHaveAttribute('data-stop', 'contact')
  await expect(page).toHaveURL('./#map')
  await page.keyboard.press('Escape')
  await expect(contact).toBeHidden()
  await expect(mode).toBeVisible()
  for (const name of ['About', 'Experience', 'Projects']) {
    const destination = mode.getByRole('button', { name, exact: true })
    await destination.click()
    await expect(mode.getByRole('complementary')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(destination).toBeFocused()
    await expect(mode).toBeVisible()
  }
  await page.keyboard.press('Escape')
  await expect(mode).toHaveCount(0)
})

test('opens kart destinations when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null })
  })
  await page.goto('./#map')
  const mode = page.getByRole('dialog', { name: 'Explore the portfolio by kart' })
  await expect(mode.locator('[data-kart-scene]')).toHaveAttribute('data-status', 'unavailable')
  await expect(mode.locator('[data-kart-scene]')).toBeHidden()
  await mode.getByRole('button', { name: 'Projects' }).click()
  await expect(mode.getByRole('heading', { name: 'Selected projects' })).toBeInViewport()
  await expect(mode.getByRole('complementary', { name: 'Selected projects' })).not.toHaveAttribute('data-roadside', '')
  await expect(page).toHaveURL('./#map')
})

test('opens a bookmarked section directly in the normal portfolio', async ({ page }) => {
  await page.goto('./#projects')
  await expect(page.getByRole('heading', { name: 'Selected projects' })).toBeInViewport()
  await expect(page.getByRole('dialog')).toHaveCount(0)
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
  await expect(footer.getByRole('link', { name: 'Email me' })).toHaveAttribute('href', /^mailto:.+@.+$/)
})
