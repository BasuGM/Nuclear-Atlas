import { expect, test, type CDPSession } from '@playwright/test'
import { sitePath } from '../../lib/paths'

type ChartMeasure = { font: string; loaded: boolean }
type ChartWindow = Window & { chartMeasures?: ChartMeasure[] }

async function renderedFonts(devtools: CDPSession, selector: string) {
  const { root } = await devtools.send('DOM.getDocument')
  const { nodeId } = await devtools.send('DOM.querySelector', { nodeId: root.nodeId, selector })
  const { fonts } = await devtools.send('CSS.getPlatformFontsForNode', { nodeId })
  return fonts
}

test('the static export renders local Inter in HTML, SVG, and italic text', async ({ page, context, baseURL }) => {
  const origin = new URL(baseURL!).origin
  const external: string[] = []
  const fonts = new Map<string, number>()
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.origin === origin) return route.continue()
    external.push(url.href)
    return route.abort()
  })
  page.on('response', (response) => {
    if (response.request().resourceType() === 'font') fonts.set(new URL(response.url()).pathname, response.status())
  })
  const devtools = await context.newCDPSession(page)
  await devtools.send('DOM.enable')
  await devtools.send('CSS.enable')

  await page.setViewportSize({ width: 1440, height: 900 })
  const surfaces = [
    { path: '/', selectors: ['h1', '.desktop-nav a', '.hero-actions a', '.world-section h2', '.chart-host svg text'] },
    { path: '/growth/', selectors: ['h1', '.selection-header h3', '.chart-host svg text'] },
    { path: '/cost/', selectors: ['h1', '#cost-lcoe', '.cost-sensitivity svg text'] },
    { path: '/studio/', selectors: ['h1', '.plant-map-wide .plant-node text'] },
    { path: '/compare/', selectors: ['h1', '.compare-row-value output'] },
    { path: '/data/', selectors: ['h1', '.data-formulas i'] },
  ]
  for (const { path, selectors } of surfaces) {
    await page.goto(sitePath(path))
    await expect(page.locator('link[rel="preload"][as="font"]')).toHaveAttribute('href', sitePath('/fonts/InterVariable.woff2'))
    await page.evaluate(() => document.fonts.ready)
    for (const selector of selectors) {
      await expect(page.locator(selector).first()).toBeVisible()
      const used = await renderedFonts(devtools, selector)
      expect(used.some((font) => font.isCustomFont && /Inter/.test(font.familyName) && font.glyphCount > 0), `${path} ${selector}`).toBe(true)
      if (selector === '.data-formulas i') {
        expect(used.some((font) => font.isCustomFont && /Inter.*Italic/.test(font.postScriptName))).toBe(true)
      }
    }
  }
  expect(fonts.get(sitePath('/fonts/InterVariable.woff2'))).toBe(200)
  expect(fonts.get(sitePath('/fonts/InterVariable-Italic.woff2'))).toBe(200)
  expect(external).toEqual([])
})

test('type roles, variable weights, and tabular figures match the tokens', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(sitePath('/'))
  await page.evaluate(() => document.fonts.ready)
  const hero = page.locator('h1')
  await expect(hero).toHaveCSS('font-size', '48px')
  await expect(hero).toHaveCSS('line-height', '48px')
  await expect(hero).toHaveCSS('letter-spacing', '-0.96px')
  await expect(hero).toHaveCSS('font-weight', '590')
  await expect(hero).toHaveCSS('font-optical-sizing', 'auto')
  await expect(hero).toHaveCSS('font-feature-settings', '"cv01", "ss03"')
  await expect(page.locator('.world-section h2').first()).toHaveCSS('line-height', '40px')
  await expect(page.locator('.desktop-nav a').first()).toHaveCSS('font-size', '16px')
  await expect(page.locator('.desktop-nav a').first()).toHaveCSS('font-weight', '400')
  await expect(page.locator('.hero-actions a').first()).toHaveCSS('font-weight', '510')
  await expect(page.locator('.wordmark').first()).toHaveCSS('font-weight', '680')
  await expect(page.locator('.readout-value').first()).toHaveCSS('font-variant-numeric', 'tabular-nums')

  const metrics = await page.evaluate(() => {
    const probe = document.createElement('span')
    probe.style.cssText = 'position:fixed; visibility:hidden; white-space:nowrap; font-size:32px;'
    document.body.append(probe)
    probe.textContent = 'Small atoms. Extraordinary energy.'
    const roles = ['light', 'normal', 'medium', 'semibold', 'bold']
    const styles = roles.map((role) => {
      probe.style.fontWeight = `var(--font-weight-${role})`
      return { weight: getComputedStyle(probe).fontWeight, width: probe.getBoundingClientRect().width }
    })
    probe.style.fontKerning = 'none'
    probe.style.letterSpacing = 'normal'
    const digitAdvances = () => [...'0123456789'].map((digit) => {
      probe.textContent = digit.repeat(8)
      return probe.getBoundingClientRect().width / 8
    })
    const proportional = digitAdvances()
    probe.style.fontVariantNumeric = getComputedStyle(document.querySelector('.readout-value')!).fontVariantNumeric
    const tabular = digitAdvances()
    probe.remove()
    return { styles, proportional, tabular }
  })
  expect(metrics.styles.map(({ weight }) => weight)).toEqual(['300', '400', '510', '590', '680'])
  expect(new Set(metrics.styles.map(({ width }) => width)).size).toBe(5)
  expect(Math.max(...metrics.proportional) - Math.min(...metrics.proportional)).toBeGreaterThan(2)
  // Allow platform rasterizers to round advances to CSS pixels.
  expect(Math.max(...metrics.tabular) - Math.min(...metrics.tabular), `tabular advances: ${metrics.tabular}`).toBeLessThanOrEqual(1)
  await page.setViewportSize({ width: 375, height: 812 })
  await expect(hero).toHaveCSS('font-size', '36px')
  await expect(page.locator('.world-section h2').first()).toHaveCSS('font-size', '28px')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await expect(page.locator('.mobile-nav a').first()).toHaveCSS('line-height', '24px')
  await page.setViewportSize({ width: 800, height: 900 })
  await expect(page.locator('.desktop-cta')).toHaveCSS('white-space', 'nowrap')
  await expect(page.locator('.desktop-cta')).toBeVisible()
  await expect(page.locator('.mobile-nav')).toHaveAttribute('hidden', '')
  await page.addStyleTag({ content: ':root { font-size: 150%; }' })
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeVisible()
})

test('chart canvas measurements wait for Inter and visible labels refit', async ({ page, context }) => {
  await page.addInitScript(() => {
    const original = CanvasRenderingContext2D.prototype.measureText
    const measure: ChartMeasure[] = []
    const chartWindow = window as ChartWindow
    chartWindow.chartMeasures = measure
    CanvasRenderingContext2D.prototype.measureText = function (text) {
      if (this.font.includes('Inter Variable') && /\d/.test(text)) {
        const loaded = [...document.fonts].some((face) => face.family.includes('Inter Variable') && face.style === 'normal' && face.status === 'loaded')
        measure.push({ font: this.font, loaded })
      }
      return original.call(this, text)
    }
  })
  let releaseFont!: () => void
  const delay = new Promise<void>((resolve) => { releaseFont = resolve })
  await page.route('**/fonts/InterVariable.woff2', async (route) => {
    await delay
    await route.continue()
  })
  try {
    await page.goto(sitePath('/growth/'), { waitUntil: 'domcontentloaded' })
    await expect(page.locator('.growth-history .chart-host')).toBeAttached()
    await expect(page.locator('.growth-history .chart-host svg')).toHaveCount(0)
  } finally {
    releaseFont()
  }

  const plot = page.locator('.growth-history .chart-host svg').first()
  const tick = plot.locator('text').first()
  await expect(tick).toHaveCSS('font-size', '12px')
  await expect(tick).toHaveCSS('font-variant-numeric', 'tabular-nums')
  await page.setViewportSize({ width: 375, height: 812 })
  await plot.scrollIntoViewIfNeeded()
  const bounds = (await plot.boundingBox())!
  await page.mouse.move(bounds.x + bounds.width * .55, bounds.y + bounds.height * .48)
  const tooltip = page.locator('.chart-tooltip-content')
  await expect(tooltip).toBeVisible()
  await expect(tooltip).toHaveCSS('font-size', '12px')
  await expect(tooltip).toHaveCSS('font-feature-settings', '"cv01", "ss03"')
  const devtools = await context.newCDPSession(page)
  await devtools.send('DOM.enable')
  await devtools.send('CSS.enable')
  const used = await renderedFonts(devtools, '.chart-tooltip-value')
  expect(used.some((font) => font.isCustomFont && /Inter/.test(font.familyName) && font.glyphCount > 0)).toBe(true)
  const measurements = await page.evaluate(() => (window as ChartWindow).chartMeasures ?? [])
  expect(measurements.some(({ font }) => font.includes('12px'))).toBe(true)
  expect(measurements.every(({ loaded }) => loaded)).toBe(true)
})
