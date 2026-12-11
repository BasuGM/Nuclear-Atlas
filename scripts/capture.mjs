import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'

const names = ['home', 'growth', 'cost', 'studio', 'compare', 'data']
const routes = process.argv.slice(2).filter((value) => !value.startsWith('--'))
const final = process.argv.includes('--final')
const laptopOnly = process.argv.includes('--laptop')
const base = process.env.NUCLEARATLAS_URL ?? (final ? 'http://127.0.0.1:4175' : 'http://127.0.0.1:4176')
const destination = process.env.NUCLEARATLAS_SCREENSHOTS ?? `qa/screenshots/${final ? 'final' : 'development'}`
const viewports = laptopOnly ? [[1280, 720]] : [[375, 812], [768, 1024], final ? [1440, 900] : [1280, 720]]
await mkdir(destination, { recursive: true })
const browser = await chromium.launch({ headless: true })
try {
  for (const name of routes.length ? routes : names) {
    if (!names.includes(name)) throw new Error(`Unknown route: ${name}`)
    for (const [width, height] of viewports) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', deviceScaleFactor: 1 })
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.route('**/*', (route) => new URL(route.request().url()).origin === new URL(base).origin ? route.continue() : route.abort())
      const response = await page.goto(base + (name === 'home' ? '/' : `/${name}/`), { waitUntil: 'networkidle' })
      if (!response?.ok()) throw new Error(`Failed to load ${name}: ${response?.status()}`)
      await page.evaluate(() => document.fonts.ready)
      for (const chart of await page.locator('.chart-slot').all()) {
        await chart.locator('svg').first().waitFor({ timeout: 10000 })
      }
      const size = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight }))
      const file = `${destination}/${name}-${width}`
      await page.screenshot({ path: `${file}.png`, fullPage: true, animations: 'disabled' })
      if (!final || laptopOnly || width === 1440) {
        await page.screenshot({ path: `${file}-fold.png`, animations: 'disabled' })
      }
      console.log(`${name} ${width}×${height}: page ${size.width}×${size.height}, ${errors.length} browser errors, ${file}.png`)
      if (size.width > width || errors.length) throw new Error(errors.join('\n') || `Unexpected horizontal overflow: ${size.width - width}px`)
      await page.close()
    }
  }
} finally {
  await browser.close()
}
