/**
 * Store images from the real UI: `bun run store` writes the 512px logo, the 1200x630
 * share image and 1280x800 screenshots to store/ (git-ignored). The extension runs
 * against a fixture page served locally and shown as example.com, with DNS answers
 * faked, so no real site or address appears. Every popup shot is placed 1:1 at 1x:
 * resampling it would blur the text.
 *
 * Env: STORE_DIR (default ../store), STORE_PORT (default: any free port).
 */
import { mkdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import type { Locator, Page } from "@playwright/test";
import { PAGE, SITE } from "./fixture-page.ts";
import { EXTENSION, expect, test } from "./fixtures.ts";

const COLORS = {
  accent: "#6366f1",
  page: "#f1f5f9",
  text: "#0f172a",
  muted: "#475569",
};
const FONT = `font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;`;

const OUT = path.resolve(
  process.env.STORE_DIR ?? path.join(import.meta.dirname, "../store"),
);

async function dataUri(file: string, type: string) {
  const bytes = await readFile(path.join(EXTENSION, "..", file));
  return `data:${type};base64,${bytes.toString("base64")}`;
}
const png = (shot: Buffer) =>
  `data:image/png;base64,${shot.toString("base64")}`;

/**
 * The popup at its own size, with nothing hovered. `until` cuts it just below an element
 * when the full popup would not fit the canvas.
 */
async function popupShot(popup: Page, until?: Locator) {
  await popup.mouse.move(0, 0);
  await popup.setViewportSize({ width: 340, height: 100 });
  const full = await popup.evaluate(() => document.body.offsetHeight);
  await popup.setViewportSize({ width: 340, height: full });
  const box = await until?.boundingBox();
  const height = box ? Math.ceil(box.y + box.height) + 12 : full;
  expect(height, "popup taller than the canvas").toBeLessThanOrEqual(760);
  return popup.screenshot({ clip: { x: 0, y: 0, width: 340, height } });
}

async function compose(canvas: Page, html: string, file: string) {
  await canvas.setViewportSize({ width: 1280, height: 800 });
  await canvas.setContent(`<!doctype html><html><head><style>
    * { box-sizing: border-box; }
    body { margin: 0; width: 1280px; height: 800px; position: relative; overflow: hidden; ${FONT}; }
    .card { position: absolute; border-radius: 14px; overflow: hidden;
      box-shadow: 0 24px 60px rgb(15 23 42 / 0.28), 0 0 0 1px rgb(15 23 42 / 0.08); }
    .card img { display: block; }
  </style></head><body>${html}</body></html>`);
  await canvas.screenshot({ path: path.join(OUT, file) });
}

async function split(
  canvas: Page,
  shot: Buffer,
  title: string,
  body: string,
  file: string,
) {
  await canvas.setViewportSize({ width: 1280, height: 800 });
  await canvas.setContent(`<!doctype html><html><head><style>
    * { box-sizing: border-box; }
    body { margin: 0; width: 1280px; height: 800px; display: flex; align-items: center; gap: 88px;
      padding: 0 112px; ${FONT} color: ${COLORS.text}; background: ${COLORS.page}; }
    .copy { flex: 1; }
    h1 { margin: 0 0 20px; font-size: 50px; line-height: 1.1; letter-spacing: -0.02em; }
    p { margin: 0; font-size: 22px; line-height: 1.5; color: ${COLORS.muted}; }
    .shot { flex: none; border-radius: 14px; overflow: hidden;
      box-shadow: 0 24px 60px rgb(15 23 42 / 0.2), 0 0 0 1px rgb(15 23 42 / 0.08); }
    .shot img { display: block; }
  </style></head><body>
    <div class="copy"><h1>${title}</h1><p>${body}</p></div>
    <div class="shot"><img src="${png(shot)}" alt=""></div>
  </body></html>`);
  await canvas.screenshot({ path: path.join(OUT, file) });
}

test.skip(process.env.STORE !== "1", "STORE=1 only");
test.use({ grants: ["https://example.com/*"] });

test("store images", async ({ context, openPage }) => {
  await mkdir(OUT, { recursive: true });

  // The fixture page is served locally and shown at its made-up address.
  const server = createServer((_req, res) => {
    res.setHeader("content-type", "text/html; charset=utf-8");
    res.end(PAGE);
  });
  await new Promise<void>((resolve) =>
    server.listen(Number(process.env.STORE_PORT ?? 0), "127.0.0.1", resolve),
  );
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;

  try {
    await context.route(/^https:\/\/example\.com\//, (route) =>
      route
        .fetch({ url: origin })
        .then((response) => route.fulfill({ response })),
    );
    // DNS-over-HTTPS answers: example.net has no mail server, the rest do.
    await context.route(
      /^https:\/\/(cloudflare-dns\.com|dns\.google)\//,
      (route) => {
        const name = new URL(route.request().url()).searchParams.get("name");
        return route.fulfill({
          headers: { "access-control-allow-origin": "*" },
          json:
            name === "example.net"
              ? { Status: 3 }
              : { Status: 0, Answer: [{ type: 15, data: `10 mail.${name}.` }] },
        });
      },
    );

    const canvas = await context.newPage();
    const site = await context.newPage();
    await site.goto(SITE);
    await site.setViewportSize({ width: 1280, height: 800 });

    // 1: the popup on the page, with what it found
    const popup = await openPage("src/popup/popup.html", SITE);
    await popup.locator("#run").click();
    await expect(popup.locator("#count")).toHaveText("9 emails found");
    // Enrichment writes to storage address by address: wait for all of them.
    await expect
      .poll(() =>
        popup.evaluate(async () => {
          const { trawl_emails } =
            await chrome.storage.local.get("trawl_emails");
          return Array.isArray(trawl_emails) ? trawl_emails.length : 0;
        }),
      )
      .toBe(9);
    await site.bringToFront();
    const page = await site.screenshot();
    const found = await popupShot(popup);
    await compose(
      canvas,
      `<img src="${png(page)}" width="1280" height="800" alt="">
       <div class="card" style="right: 40px; top: 28px"><img src="${png(found)}" alt=""></div>`,
      "01-collect.png",
    );

    // 2: the dashboard, with each address checked
    const dashboard = await openPage("src/dashboard/dashboard.html");
    await expect(dashboard.locator("#email-tbody tr")).toHaveCount(9);
    await dashboard.mouse.move(0, 0);
    await dashboard.screenshot({ path: path.join(OUT, "02-dashboard.png") });
    await dashboard.close();

    // 3: what kind of page it is, and where else to look
    await popup.close();
    const intel = await openPage("src/popup/popup.html", SITE);
    await intel.locator("#page-intel-panel summary").click();
    await expect(intel.locator("#page-type")).toHaveText("company");
    await expect(intel.locator("#page-related")).not.toBeEmpty();
    await split(
      canvas,
      await popupShot(intel),
      "Know the page before you write",
      "Its type, the social profiles it links to, and the contact, about and team pages nearby.",
      "03-page.png",
    );
    await intel.close();

    // The logo and the share image
    const mark = await dataUri("icons/icon.svg", "image/svg+xml");
    await canvas.setViewportSize({ width: 512, height: 512 });
    await canvas.setContent(
      `<body style="margin:0;background:transparent"><img src="${mark}" width="512" height="512" style="display:block"></body>`,
    );
    await canvas.screenshot({
      path: path.join(OUT, "logo-512.png"),
      omitBackground: true,
    });

    // The share image: name and plain description, from the README. No address:
    // forks and local builds ship the same file.
    await canvas.setViewportSize({ width: 1200, height: 630 });
    await canvas.setContent(`<!doctype html><html><head><style>
      * { box-sizing: border-box; }
      body { margin: 0; width: 1200px; height: 630px; padding: 72px 80px; display: flex;
        flex-direction: column; justify-content: space-between; ${FONT}
        background: #ffffff; color: ${COLORS.text}; }
      .brand { display: flex; align-items: center; gap: 18px; font-size: 38px; font-weight: 700; letter-spacing: -0.02em; }
      h1 { margin: 0 0 24px; max-width: 980px; font-size: 72px; line-height: 1.07; letter-spacing: -0.03em; }
      h1 em { font-style: normal; color: ${COLORS.accent}; }
      p { margin: 0; font-size: 30px; line-height: 1.4; color: ${COLORS.muted}; }
    </style></head><body>
      <div class="brand"><img src="${mark}" width="56" height="56" alt="">Trawl</div>
      <div><h1>Find, check and export the <em>email addresses</em> on any web page</h1>
        <p>A Chrome extension. No account, no API key, no quota.</p></div>
    </body></html>`);
    await canvas.screenshot({ path: path.join(OUT, "og.png") });
  } finally {
    server.close();
  }
});
