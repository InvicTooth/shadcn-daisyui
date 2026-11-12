import { homedir } from "node:os";
import path from "node:path";
import { defineConfig } from "@playwright/test";
import { Browser, getInstalledBrowsers } from "@puppeteer/browsers";

const cacheDir = path.join(homedir(), ".cache/chrome-for-testing");
const browsers = (await getInstalledBrowsers({ cacheDir })).filter(
  (b) => b.browser === Browser.CHROME,
);
browsers.sort((a, b) =>
  b.buildId.localeCompare(a.buildId, undefined, { numeric: true }),
);
const executablePath =
  process.env.CHROME_EXECUTABLE_PATH || browsers[0]?.executablePath;
if (!executablePath)
  throw new Error("Install Chrome for Testing stable; see README.md");
export default defineConfig({
  timeout: 30000,
  expect: { timeout: 5000 },
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  workers: 1,
  use: {
    locale: "en-US",
    reducedMotion: "reduce",
    actionTimeout: 10000,
    screenshot: "only-on-failure",
    baseURL: "http://127.0.0.1:4173",
    headless: true,
    launchOptions: { executablePath },
  },
  webServer: {
    command: "bun run preview --port 4173 --strictPort",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
  },
});
