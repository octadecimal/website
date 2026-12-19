import { execFileSync } from 'node:child_process';
import { defineConfig, devices } from '@playwright/test';

function resolvePort(): number {
  const existing = process.env['PLAYWRIGHT_PORT'];
  if (existing) {
    const parsed = Number(existing);
    if (Number.isInteger(parsed) && parsed > 0 && parsed < 65536) {
      return parsed;
    }
  }

  const raw = execFileSync(
    process.execPath,
    [
      '-e',
      "const net = require('node:net'); const s = net.createServer(); s.listen(0, '127.0.0.1', () => { process.stdout.write(String(s.address().port)); s.close(); });",
    ],
    { encoding: 'utf8' },
  ).trim();

  const port = Number(raw);
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error(`Failed to allocate free localhost port for Playwright: "${raw}"`);
  }
  process.env['PLAYWRIGHT_PORT'] = String(port);
  return port;
}

const port = resolvePort();
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  retries: process.env['CI'] ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: `"${process.execPath}" ./node_modules/astro/astro.js preview --host 127.0.0.1 --port ${port}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
