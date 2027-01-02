// Run from the site checkout with Playwright. Only files in this checkout are served.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_LIB || "playwright");
const base = "https://preview.invalid/";
const root = path.resolve(__dirname, "..");
const routes = [
  "server-mods.html", "server-history.html", "server-download.html",
  ...["common-questions", "download-help", "client-options", "windows-cleanup", "gameplay-recipes"]
    .map(name => "server-help.html?article=" + name),
  ...["pcl-title", "manual-pcl", "hmcl-title", "android", "prism-title"]
    .map(name => "help/launcher-import.html#" + name),
  "help/migrator.html", "help/asking-for-help.html", "help/software-practice.html",
  "server-rules.html", "server-thanks.html"
];

async function run(browser, width, lang, reduce) {
  const page = await browser.newPage({
    viewport: {width, height: width < 800 ? 795 : 720},
    reducedMotion: reduce ? "reduce" : "no-preference",
    hasTouch: width < 800, isMobile: width < 800
  });
  const errors = [];
  page.setDefaultTimeout(5000);
  page.on("pageerror", e => errors.push(e.message));
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin + "/" !== base) return route.abort();
    const file = path.resolve(root, "." + decodeURIComponent(url.pathname));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      return route.abort();
    }
    return route.fulfill({path: file});
  });
  let rows = 0, keyboard = 0, indexes = 0;
  const get = s => page.locator(s);
  for (const route of routes) {
    if (route.endsWith("#prism-title") && lang === "zh") continue;
    const url = new URL(route, base);
    url.searchParams.set("lang", lang);
    const id = [width, lang, route].join(" ");
    await page.goto(url.href, {waitUntil: "load"});
    await page.evaluate(() => document.fonts.ready);
    if (route.startsWith("server-help")) await get("body.help-article-page").waitFor();
    if (route.includes("launcher-import") && width === 820) {
      const media = await get(".article-step > figure:visible").evaluateAll(nodes =>
        nodes.map(el => {
          const box = el.getBoundingClientRect(), parent = el.parentElement.getBoundingClientRect();
          const text = el.previousElementSibling.getBoundingClientRect();
          return box.width > 200 && box.right <= parent.right + 1 &&
            (box.top >= text.bottom - 1 || box.left >= text.right - 1);
        }));
      assert.ok(media.length && media.every(Boolean), id + " tablet media columns");
    }
    if (await get("nav.toc").count()) {
      // The animated ::before is translated below the button. Measure only the text.
      const bad = await get("nav.toc a").evaluateAll(nodes => nodes.filter(a => {
        const box = a.getBoundingClientRect(), range = document.createRange();
        range.selectNodeContents(a);
        const text = range.getBoundingClientRect();
        return !a.classList.contains("action-link") || a.clientHeight < 40 ||
          text.width < 2 || text.left < box.left - 1 || text.right > box.right + 1 ||
          text.top < box.top - 1 || text.bottom > box.bottom + 1 ||
          !document.getElementById(a.hash.slice(1));
      }).map(a => a.hash));
      assert.deepEqual(bad, [], id + " index");
      const last = get("nav.toc a").last();
      await last.focus();
      await last.press("Enter");
      await page.waitForFunction(hash => location.hash === hash, await last.getAttribute("href"));
      indexes++;
      continue;
    }
    const visible = get("main details:visible > summary:visible");
    if (await visible.count()) {
      // Exercise native keyboard activation while the normal transition runs.
      const summary = visible.first();
      await summary.evaluate(s => s.scrollIntoView({behavior:"instant", block:"center"}));
      const opened = () => summary.evaluate(s => s.parentElement.open);
      if (await opened()) await summary.press("Space");
      await summary.press("Enter");
      assert.ok(await opened(), id + " Enter");
      await page.waitForFunction(s => {
        const box = s.parentElement.getBoundingClientRect();
        const body = s.nextElementSibling.getBoundingClientRect();
        return body.height > 0 && Math.abs(box.bottom - body.bottom - 1) <= 1;
      }, await summary.elementHandle());
      await summary.press("Space");
      assert.ok(!(await opened()), id + " Space");
      keyboard++;
    }
    // Measure all visible rows expanded, including nested disclosures.
    await page.emulateMedia({reducedMotion:"reduce"});
    const result = await page.evaluate(async () => {
      const details = [...document.querySelectorAll("main details")];
      const bad = [];
      for (const d of details) d.open = true;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      let count = 0;
      for (const d of details) {
        const names = [...d.children].map(n => n.localName).join(",");
        if (names !== "summary,div") { bad.push(names); continue; }
        const [s, body] = d.children;
        if (!d.getClientRects().length || !s.offsetHeight) continue;
        count++;
        const box = d.getBoundingClientRect();
        const h = s.getBoundingClientRect();
        const b = body.getBoundingClientRect();
        const mark = getComputedStyle(s, "::after"), style = getComputedStyle(s);
        const check = (ok, hint) => {
          if (!ok) bad.push([hint, d.className, s.innerText.slice(0, 24)]);
        };
        check(mark.width === "16px" && mark.height === "16px" && mark.transform !== "none", "marker");
        check(parseFloat(style.paddingInlineStart) >= 14 && h.height >= 54, "inset");
        check(Math.abs(b.top - h.bottom) <= 1 && b.height > 0, "seam");
        check(Math.abs(b.left - h.left) <= 1 && Math.abs(b.right - h.right) <= 1, "alignment");
        check(Math.abs(box.width - h.width - 2) <= 1, "border");
        check(s.scrollWidth <= s.clientWidth + 1 && body.scrollWidth <= body.clientWidth + 1, "overflow");
      }
      if (document.documentElement.scrollWidth > innerWidth + 1) bad.push("document");
      return {count, bad};
    });
    assert.deepEqual(result.bad, [], id);
    rows += result.count;
    if (route.endsWith("software-practice.html")) {
      const chip = get("[data-os-filter=file]");
      await chip.click();
      const hits = get(".os-incident:visible");
      const total = await get(".os-incident").count();
      assert.ok(await hits.count() > 0 && await hits.count() < total, id + " filter");
      await get("[data-os-filter=all]").click();
      assert.equal(await hits.count(), total, id + " reset");
      const image = get(".lab-photo:visible").first();
      await image.click();
      await get("#zoom[open] img").waitFor();
      await page.waitForFunction(() => document.querySelector("#zoom img").naturalWidth > 0);
      await page.keyboard.press("Escape");
      await get("#zoom").waitFor({state: "hidden"});
    }
    if (route.endsWith("server-download.html")) {
      const all = get(".archive-toggle");
      const total = await get("details.release-archive").count();
      assert.ok(total > 0, id + " archive groups");
      const countOpen = () => get("details.release-archive[open]").count();
      const wasOpen = await countOpen() === total;
      await all.click();
      assert.equal(await countOpen(), wasOpen ? 0 : total, id + " first toggle");
      await all.click();
      assert.equal(await countOpen(), wasOpen ? total : 0, id + " second toggle");
      assert.equal(await all.locator("[data-expand]").isVisible(), !wasOpen);
    }
    await page.emulateMedia({reducedMotion:reduce ? "reduce" : "no-preference"});
  }
  assert.deepEqual(errors, []);
  assert.ok(rows >= 80 && keyboard >= 8 && indexes === 2);
  console.log({width, lang, rows, keyboard, indexes});
  await page.close();
}

(async () => {
  const browser = await chromium.launch({headless:true, executablePath: process.env.CHROMIUM_PATH});
  try {
    await Promise.all([[320, "en", true], [402, "zh", false], [820, "zh", true], [1280, "zh", true], [1024, "en", false]]
      .map(args => run(browser, ...args)));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
