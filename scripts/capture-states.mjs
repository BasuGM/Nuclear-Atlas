import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { expect } from '@playwright/test'

const baseURL = process.env.NUCLEARATLAS_URL ?? 'http://127.0.0.1:4175'
const destination = process.env.NUCLEARATLAS_SCREENSHOTS ?? 'qa/screenshots/states'
await mkdir(destination, { recursive: true })
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ baseURL, viewport: { width: 375, height: 812 }, reducedMotion: 'reduce' })
  await page.route('**/*', (route) => new URL(route.request().url()).origin === new URL(baseURL).origin
    ? route.continue() : route.abort())
  const screenshot = async (name) => {
    await page.evaluate(() => document.fonts.ready)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    if (overflow > 1) throw new Error(`${name}: page overflowed by ${overflow}px`)
    await page.screenshot({ path: `${destination}/${name}.png`, animations: 'disabled' })
    console.log(name)
  }

  await page.goto('/')
  await page.getByRole('button', { name: 'Open menu' }).focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'Home' })).toBeFocused()
  await screenshot('mobile-menu-keyboard-focus')

  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/growth/?metric=perCapita&year=2024&countries=USA,TWN,TZA,VCT')
  await expect(page.locator('.selection-header')).toContainText('4 of 4')
  await page.locator('[data-country="BRA"]').hover()
  await expect(page.getByRole('tooltip')).toContainText('Brazil')
  await screenshot('growth-map-hover-and-missing-data')

  await page.locator('.growth-history').scrollIntoViewIfNeeded()
  const chart = page.locator('.growth-history .chart-host svg').first()
  await expect(chart).toBeVisible()
  const frame = await chart.boundingBox()
  await page.mouse.move(frame.x + frame.width * .55, frame.y + frame.height * .48)
  await screenshot('growth-chart-hover')

  await page.setViewportSize({ width: 320, height: 568 })
  await page.locator('.country-chips').scrollIntoViewIfNeeded()
  await screenshot('growth-four-long-countries-320')

  await chart.scrollIntoViewIfNeeded()
  const narrowFrame = await chart.boundingBox()
  await page.mouse.move(narrowFrame.x + narrowFrame.width * .55, narrowFrame.y + narrowFrame.height * .47)
  const narrowTooltip = page.locator('.growth-history .chart-tooltip-content')
  await expect(narrowTooltip).toContainText('Saint Vincent and the Grenadines')
  await expect(narrowTooltip.locator('.chart-tooltip-line').last()).toContainText('0 kWh/person')
  const tooltipBox = await narrowTooltip.boundingBox()
  const plotElement = await page.locator('.growth-history .chart-host').boundingBox()
  if (tooltipBox.x < plotElement.x - 1 || tooltipBox.x + tooltipBox.width > plotElement.x + plotElement.width + 1 ||
      tooltipBox.y < plotElement.y - 1 || tooltipBox.y + tooltipBox.height > plotElement.y + plotElement.height + 1) {
    throw new Error('The narrow chart tooltip exceeds its plot.')
  }
  await screenshot('growth-chart-hover-320')

  await page.goto('/growth/?metric=perCapita&countries=')
  await page.getByRole('searchbox', { name: 'Search countries' }).fill('does not exist')
  await expect(page.getByText('No matches. Try a country name or three-letter code.')).toBeVisible()
  await page.locator('.growth-history').scrollIntoViewIfNeeded()
  await screenshot('growth-empty-and-no-matches')

  await page.goto('/cost/')
  const controls = {
    'Plant capacity (MWe)': '10000', 'Overnight cost (USD/kW)': '30000', 'Construction (years)': '20',
    'Real discount rate (%)': '20', 'Operating life (years)': '1', 'Capacity factor (%)': '0.1',
    'Fixed O&M (USD/kW-year)': '1000', 'Variable O&M (USD/MWh)': '300', 'Fuel (USD/MWh)': '300',
  }
  for (const [label, value] of Object.entries(controls)) await page.getByLabel(label, { exact: true }).fill(value)
  await expect(page.locator('#cost-lcoe')).toHaveText(/^[\d,]+\.\d{2}$/)
  await page.locator('.cost-result').scrollIntoViewIfNeeded()
  await screenshot('cost-extreme-value-320')
  await page.locator('.cost-sensitivity').scrollIntoViewIfNeeded()
  await expect(page.locator('.cost-sensitivity svg').first()).toBeVisible()
  await screenshot('cost-extreme-sensitivity-320')
  await page.getByLabel('Capacity factor (%)', { exact: true }).fill('0')
  await page.locator('.cost-result').scrollIntoViewIfNeeded()
  await expect(page.getByText('LCOE is unavailable at zero generation.')).toBeVisible()
  await screenshot('cost-zero-energy')

  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/studio/')
  for (const name of ['Thermal input', 'Net efficiency', 'Annual capacity factor']) await page.getByRole('slider', { name }).press('End')
  await expect(page.locator('#studio-annual')).toHaveText('19.71TWh')
  await screenshot('studio-upper-bounds')
  await page.getByRole('button', { name: 'Condenser', exact: true }).press('Enter')
  await expect(page.locator('.plant-description')).toContainText('condenses')
  await screenshot('studio-selected-component')

  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/compare/')
  await page.getByRole('spinbutton', { name: 'Solar PV capacity factor (%)' }).fill('0')
  const table = page.getByRole('region', { name: 'Generation and equivalent capacity results' })
  await table.scrollIntoViewIfNeeded()
  await table.evaluate((element) => { element.scrollLeft = element.scrollWidth })
  await expect(page.getByRole('row', { name: /^Solar PV/ })).toContainText('Unavailable')
  await screenshot('compare-impossible-match-320-scrolled')
  await table.evaluate((element) => { element.scrollLeft = 0 })
  await screenshot('compare-impossible-match-320')

  await page.goto('/data/')
  await page.locator('.coverage-table').scrollIntoViewIfNeeded()
  await screenshot('data-coverage-320')

  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/studio/')
  await page.addStyleTag({ content: ':root { font-size: 150%; }' })
  await page.locator('.plant-map-small').scrollIntoViewIfNeeded()
  await expect(page.locator('.plant-map-small .plant-node text').first()).toHaveCSS('font-size', '18px')
  await screenshot('studio-text-150')

  await page.goto('/growth/')
  await page.addStyleTag({ content: ':root { font-size: 150%; }' })
  const enlargedChart = page.locator('.growth-history .chart-host svg').first()
  await expect(enlargedChart.locator('text').first()).toHaveCSS('font-size', '18px')
  await enlargedChart.scrollIntoViewIfNeeded()
  await screenshot('growth-chart-text-150')
} finally {
  await browser.close()
}
