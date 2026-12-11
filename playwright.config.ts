import { defineConfig } from '@playwright/test'
import { sitePath } from './lib/paths'

const externalURL = process.env.NUCLEARATLAS_URL
const port = process.env.NUCLEARATLAS_PORT ?? '4175'
const url = externalURL ?? `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './tests/e2e',
  workers: 2,
  fullyParallel: true,
  timeout: 45000,
  reporter: 'list',
  use: {
    baseURL: url,
    browserName: 'chromium',
    viewport: { width: 1280, height: 720 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: externalURL ? undefined : {
    command: 'npm run serve',
    url: `${url}${sitePath('/')}`,
    reuseExistingServer: true,
    timeout: 20000,
  },
})
