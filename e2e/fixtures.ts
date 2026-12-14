/**
 * Playwright fixtures: the built extension loaded into Playwright's Chromium (the one
 * build that still accepts --load-extension; it works headless). A tab stands in for the
 * popup, because Playwright cannot open the toolbar popup itself.
 *
 * Env: EXTENSION_DIR (default ../dist), HEADED=1 shows the window.
 */
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  test as base,
  chromium,
  type BrowserContext,
  type Page,
} from "@playwright/test";

export const EXTENSION = path.resolve(
  process.env.EXTENSION_DIR ?? path.join(import.meta.dirname, "../dist"),
);

interface Fixtures {
  /**
   * Hosts the test build may read without Chrome's prompt, which a headless run cannot
   * answer. Granted in a throwaway copy of dist/ under the OS temp directory: the
   * shipped build never holds them.
   */
  grants: string[];
  context: BrowserContext;
  extensionId: string;
  /** Opens a page of the extension, e.g. `src/popup/popup.html`, as a tab. */
  openPage: (file: string, tabUrl?: string) => Promise<Page>;
}

async function extensionDir(grants: string[]): Promise<{
  dir: string;
  cleanup: () => Promise<void>;
}> {
  if (grants.length === 0) {
    return { dir: EXTENSION, cleanup: () => Promise.resolve() };
  }
  const dir = await mkdtemp(path.join(os.tmpdir(), "trawl-e2e-"));
  await cp(EXTENSION, dir, { recursive: true });
  const file = path.join(dir, "manifest.json");
  const manifest = JSON.parse(await readFile(file, "utf8"));
  manifest.host_permissions = grants;
  await writeFile(file, JSON.stringify(manifest, null, 2));
  return { dir, cleanup: () => rm(dir, { recursive: true, force: true }) };
}

export const test = base.extend<Fixtures>({
  grants: [[], { option: true }],

  context: async ({ grants }, use) => {
    const { dir, cleanup } = await extensionDir(grants);
    const context = await chromium.launchPersistentContext("", {
      channel: "chromium",
      headless: process.env.HEADED !== "1",
      viewport: { width: 1280, height: 800 },
      args: [`--disable-extensions-except=${dir}`, `--load-extension=${dir}`],
    });
    await use(context);
    await context.close();
    await cleanup();
  },

  extensionId: async ({ context }, use) => {
    const worker =
      context.serviceWorkers()[0] ??
      (await context.waitForEvent("serviceworker"));
    await use(new URL(worker.url()).host);
  },

  openPage: async ({ context, extensionId }, use) => {
    await use(async (file, tabUrl) => {
      const page = await context.newPage();
      if (tabUrl !== undefined) {
        // The popup scans "the active tab": point it at the page under test.
        await page.addInitScript((pattern) => {
          const query = chrome.tabs.query.bind(chrome.tabs);
          chrome.tabs.query = (() =>
            query({ url: pattern })) as unknown as typeof chrome.tabs.query;
        }, tabUrl);
      }
      await page.goto(`chrome-extension://${extensionId}/${file}`);
      return page;
    });
  },
});

export const { expect } = test;
