import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4321/bnr-archive/'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/site.spec.ts',
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { browserName: 'chromium', baseURL, trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { viewport: { width: 1366, height: 900 } } },
    {
      name: 'mobile-chromium',
      use: {
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: 'pnpm preview --host 127.0.0.1 --port 4321',
    url: baseURL,
    reuseExistingServer: false,
  },
})
