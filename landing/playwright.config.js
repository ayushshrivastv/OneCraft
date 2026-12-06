import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4598'

export default defineConfig({
  testDir: './tests/browser',
  use: { baseURL, browserName: 'chromium', reducedMotion: 'reduce' },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4598 --strictPort',
    url: baseURL,
  },
})
