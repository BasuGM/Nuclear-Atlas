import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'

const base = process.env.NUCLEARATLAS_URL ?? 'http://127.0.0.1:4175'
const origin = new URL(base).origin
const temporary = await mkdtemp(join(tmpdir(), 'nuclearatlas-zoom-'))
const extension = join(temporary, 'extension')
const destination = process.env.NUCLEARATLAS_SCREENSHOTS ?? 'qa/screenshots/zoom'
const routes = [['home', '/'], ['growth', '/growth/'], ['cost', '/cost/'], ['studio', '/studio/'], ['compare', '/compare/'], ['data', '/data/']]
await mkdir(extension)
await mkdir(destination, { recursive: true })
await writeFile(join(extension, 'manifest.json'), JSON.stringify({
  manifest_version: 3,
  name: 'NuclearAtlas local browser zoom QA',
  version: '1.0',
  host_permissions: [`${origin}/*`],
  background: { service_worker: 'background.js' },
}))
await writeFile(join(extension, 'background.js'), 'chrome.runtime.onInstalled.addListener(() => {});')

let context
try {
  context = await chromium.launchPersistentContext(join(temporary, 'profile'), {
    channel: 'chromium',
    viewport: null,
    headless: true,
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`, '--window-size=1440,900'],
  })
  const worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker', { timeout: 12000 })
  const page = context.pages()[0] ?? await context.newPage()
  const cdp = await context.newCDPSession(page)
  await context.route('http*://**/*', (route) =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort())
  await page.goto(base)
  const initial = await page.evaluate(() => ({ width: innerWidth, scale: devicePixelRatio }))
  for (const zoom of [1.25, 1.5]) {
    const applied = await worker.evaluate(async ({ origin, zoom }) => {
      const [tab] = await chrome.tabs.query({ url: origin + '/*' })
      if (tab?.id === undefined) throw new Error('The preview tab was not found.')
      await chrome.tabs.setZoom(tab.id, zoom)
      return chrome.tabs.getZoom(tab.id)
    }, { origin, zoom })
    if (Math.abs(applied - zoom) > .001) throw new Error(`Browser zoom failed: ${applied}`)
    for (const [name, path] of routes) {
      await page.goto(base + path, { waitUntil: 'networkidle' })
      await page.evaluate(() => document.fonts.ready)
      const size = await page.evaluate(() => ({
        width: innerWidth, scale: devicePixelRatio, scroll: document.documentElement.scrollWidth,
      }))
      if (size.scroll > size.width + 1 || Math.abs(size.scale / initial.scale - zoom) > .02 ||
          Math.abs(size.width * zoom - initial.width) > 3) throw new Error(`${zoom} ${name}: ${JSON.stringify(size)}`)
      const capture = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
      const png = Buffer.from(capture.data, 'base64')
      const pixelWidth = png.readUInt32BE(16)
      if (pixelWidth < size.width * zoom - 3) throw new Error(`Incomplete zoom screenshot: ${pixelWidth}px`)
      await writeFile(`${destination}/${name}-${zoom * 100}.png`, png)
      console.log(`${name}: ${zoom * 100}% native zoom, CSS width ${size.width}, DPR ${size.scale}, no document overflow.`)
    }
  }
} finally {
  await context?.close()
  await rm(temporary, { recursive: true, force: true })
}
