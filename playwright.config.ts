import { defineConfig, devices } from '@playwright/test';

// E2E tests run against the production build served by `vite preview`.
export default defineConfig({
  testDir: 'tests/e2e',
  // CI renders WebGL in software, several times slower: give the walk more time there.
  timeout: process.env.CI ? 120_000 : 60_000,
  // Software WebGL is CPU-heavy: a couple of workers keeps frame times realistic.
  workers: process.env.CI ? 1 : 2,
  expect: { timeout: process.env.CI ? 25_000 : 10_000 },
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
    launchOptions: {
      // Software WebGL so the Three.js corridor renders in headless Chromium.
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    },
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
