import AxeBuilder from '@axe-core/playwright'
import { expect, test, webkit, type Page } from '@playwright/test'
import { sitePath } from '../../lib/paths'

const routes = [
  { name: 'Home', path: '/', h1: 'Small atoms. Extraordinary energy.', aboveFold: ['.hero-actions', '.home-preview', '.preview-visual', '#home-net', '#home-rejected', '#home-annual', '.preview-controls'] },
  { name: 'Growth', path: '/growth/', h1: 'The geography of nuclear power', aboveFold: ['.map-stage', '.map-legend', '#growth-year', '#chip-USA', '#country-search'] },
  { name: 'Cost', path: '/cost/', h1: 'What shapes nuclear costs?', aboveFold: ['.cost-stack', '#cost-lcoe', '.cost-fields input', '.cost-sensitivity .chart-slot'] },
  { name: 'Power Studio', path: '/studio/', h1: 'Power Studio', aboveFold: ['.plant-stage', '#studio-annual', '.studio-controls .range-input'] },
  { name: 'Compare', path: '/compare/', h1: 'Same capacity. Different output.', aboveFold: ['.compare-bars', '#compare-target', '.compare-toolbar .range-input'] },
  { name: 'Data', path: '/data/', h1: 'Data & methodology', aboveFold: ['.data-release', '.release-downloads'] },
]
const viewports = [
  { width: 320, height: 568 }, { width: 375, height: 812 }, { width: 430, height: 932 },
  { width: 768, height: 1024 }, { width: 1024, height: 768 }, { width: 1280, height: 720 },
  { width: 1440, height: 900 }, { width: 1920, height: 1080 },
]

async function ready(page: Page) {
  const slots = await page.locator('.chart-slot').all()
  for (const slot of slots) await expect(slot.locator('svg').first()).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
}

async function expectNoOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    root: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }))
  expect(dimensions.root, 'document width').toBeLessThanOrEqual(dimensions.viewport + 1)
  expect(dimensions.body, 'body width').toBeLessThanOrEqual(dimensions.viewport + 1)
}

async function exercise(page: Page, path: string) {
  if (path === '/') {
    await page.getByRole('slider', { name: 'Net efficiency' }).press('End')
    await expect(page.locator('#home-net')).toHaveText('1,350MWe')
  } else if (path === '/growth/') {
    await page.getByLabel('Metric', { exact: true }).selectOption('share')
    await expect(page).toHaveURL(/metric=share/)
    await expect(page.locator('#map-title')).toHaveText('Share of electricity generated')
  } else if (path === '/cost/') {
    await page.getByLabel('Real discount rate (%)').fill('0')
    await expect(page.locator('#cost-lcoe')).toHaveText('40.37')
  } else if (path === '/studio/') {
    await page.getByRole('button', { name: 'Large', exact: true }).click()
    await expect(page.locator('#studio-net')).toHaveText('1,620MWe')
  } else if (path === '/compare/') {
    await page.getByRole('slider', { name: 'Shared capacity' }).press('End')
    await expect(page.locator('#compare-target')).toHaveText('78.84')
  } else {
    const download = page.waitForEvent('download')
    await page.getByRole('link', { name: 'Download source metadata' }).click()
    expect((await download).suggestedFilename()).toBe('nuclear-metadata.json')
  }
}

for (const viewport of viewports) {
  for (const { name, path, h1, aboveFold } of routes) {
    test(`${name} at ${viewport.width}×${viewport.height} loads, fits, and responds`, async ({ page, context, baseURL }) => {
      await page.setViewportSize(viewport)
      const external: string[] = []
      const errors: string[] = []
      await context.route('**/*', (route) => {
        if (new URL(route.request().url()).origin === new URL(baseURL!).origin) return route.continue()
        external.push(route.request().url())
        return route.abort()
      })
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
      page.on('response', (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`) })
      expect((await page.goto(sitePath(path)))?.ok()).toBe(true)
      await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(h1)
      await ready(page)
      await expectNoOverflow(page)

      if (viewport.width === 1280 || viewport.width === 1440) {
        for (const selector of aboveFold) {
          const box = await page.locator(selector).first().boundingBox()
          expect(box, selector).not.toBeNull()
          expect(box!.y, selector).toBeGreaterThanOrEqual(0)
          expect(box!.y + box!.height, selector).toBeLessThanOrEqual(viewport.height + 1)
        }
      }

      if (path !== '/' && viewport.width >= 780) {
        await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name, exact: true })).toHaveAttribute('aria-current', 'page')
      }
      await exercise(page, path)
      await expectNoOverflow(page)
      expect(errors).toEqual([])
      expect(external).toEqual([])
    })
  }
}

for (const { path, name } of routes) {
  test(`${name} passes automated WCAG A and AA checks`, async ({ page }) => {
    await page.goto(sitePath(path))
    await ready(page)
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(results.violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])).toEqual([])
  })
}

test('mobile menu supports keyboard, real touch, Escape, and route changes', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })
  try {
    const page = await context.newPage()
    await page.goto(sitePath('/'))
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('main')).toBeFocused()
    const toggle = page.getByRole('button', { name: 'Open menu' })
    await toggle.focus()
    await page.keyboard.press('Enter')
    const nav = page.getByRole('navigation', { name: 'Mobile' })
    await expect(nav).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(nav).not.toBeVisible()
    await expect(toggle).toBeFocused()
    await toggle.tap()
    await nav.getByRole('link', { name: 'Growth' }).tap()
    await expect(page).toHaveURL(/\/growth\/$/)
    await expect(nav).not.toBeVisible()
    await toggle.tap()
    await expect(nav.getByRole('link', { name: 'Growth' })).toHaveAttribute('aria-current', 'page')
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(results.violations.map(({ id }) => id)).toEqual([])
    await nav.getByRole('link', { name: 'Data' }).focus()
    await page.keyboard.press('Tab')
    await expect(nav).not.toBeVisible()
    await expect(page.getByRole('button', { name: 'Play years' })).toBeFocused()
  } finally {
    await context.close()
  }
})

test('historical charts refit on real resize and client route navigation', async ({ page }) => {
  await page.goto(sitePath('/growth/?metric=share&year=2010&countries=USA,FRA,CHN,IND'))
  await ready(page)
  const svg = page.locator('.growth-history .chart-host svg').first()
  await svg.scrollIntoViewIfNeeded()
  const frame = await svg.boundingBox()
  await page.mouse.move(frame!.x + frame!.width * .75, frame!.y + frame!.height * .47)
  await expect(page.locator('.growth-history .chart-tooltip-content')).toBeVisible()
  for (const width of [1280, 1024, 1023, 780, 779, 768, 767, 615, 614, 375, 320, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(async () => svg.evaluate((element) =>
      Math.abs(element.getBoundingClientRect().width - element.closest('.chart-host')!.getBoundingClientRect().width),
    )).toBeLessThan(2)
    await expectNoOverflow(page)
  }
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Cost', exact: true }).click()
  await expect(page).toHaveURL(/\/cost\/$/)
  await ready(page)
  await page.goBack()
  await expect(page.locator('#growth-year')).toHaveText('2010')
  await expect(page.locator('.selection-header')).toContainText('4 of 4')
  await expect(svg).toBeVisible()
})

test('map hover, click, max selection and long labels remain usable', async ({ page }) => {
  await page.goto(sitePath('/growth/?countries=CHN,FRA,USA'))
  const brazil = page.locator('[data-country="BRA"]')
  await brazil.hover()
  await expect(page.getByRole('tooltip')).toContainText('Brazil')
  await brazil.click()
  await expect(page.locator('.selection-header')).toContainText('4 of 4')
  await expect(page.getByRole('button', { name: 'Remove Brazil from comparison' })).toBeVisible()
  await page.setViewportSize({ width: 320, height: 568 })
  await page.getByRole('button', { name: 'Remove Brazil from comparison' }).click()
  const search = page.getByRole('searchbox', { name: 'Search countries' })
  await search.fill('saint vincent')
  await expect(page.locator('.country-results')).toContainText(/saint vincent and the grenadines/i)
  await page.getByRole('button', { name: /^Select saint vincent/i }).first().click()
  await expectNoOverflow(page)
  await expect(page.locator('.selection-header')).toContainText('4 of 4')
})

test('production journey runs without third-party network access', async ({ page, context, baseURL }) => {
  const outside: string[] = []
  await context.route('**/*', (route) => {
    if (new URL(route.request().url()).origin === new URL(baseURL!).origin) return route.continue()
    outside.push(route.request().url())
    return route.abort()
  })
  await page.goto(sitePath('/'))
  await page.getByRole('link', { name: 'Explore global growth' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The geography of nuclear power')
  await page.getByLabel('Metric', { exact: true }).selectOption('perCapita')
  await expect(page).toHaveURL(/metric=perCapita/)
  await page.getByRole('link', { name: 'Open Studio' }).click()
  await expect(page.locator('#studio-net')).toHaveText('990MWe')
  await page.getByRole('slider', { name: 'Net efficiency' }).press('End')
  await expect(page.locator('#studio-net')).toHaveText('1,350MWe')
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Data', exact: true }).click()
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download nuclear electricity data' }).click()
  expect((await download).suggestedFilename()).toBe('nuclear-electricity.csv')
  expect(outside).toEqual([])
})

test('increased text size and reduced motion preserve the layouts', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const width of [320, 375, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    for (const { path } of routes) {
      await page.goto(sitePath(path))
      await ready(page)
      await page.addStyleTag({ content: ':root { font-size: 150% !important; }' })
      await expectNoOverflow(page)
      if (width === 320 && path === '/data/') {
        const coverage = page.getByRole('region', { name: 'Historical data coverage' })
        await expect(coverage.getByRole('columnheader', { name: 'Areas' })).toBeVisible()
        expect(await coverage.locator('tbody td:last-child').evaluateAll((cells) => cells.every((cell) => {
          const text = document.createRange()
          text.selectNodeContents(cell)
          return text.getClientRects().length === 1 && cell.scrollWidth <= cell.clientWidth
        }))).toBe(true)
      }
      expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true)
    }
  }
})

test('WebKit displays and operates all routes at 375px', async ({ baseURL }) => {
  const browser = await webkit.launch()
  try {
    const page = await browser.newPage({ baseURL, viewport: { width: 375, height: 812 } })
    for (const { path, h1 } of routes) {
      await page.goto(sitePath(path))
      await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(h1)
      await ready(page)
      await exercise(page, path)
      await expectNoOverflow(page)
    }
  } finally {
    await browser.close()
  }
})
