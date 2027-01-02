// Local-only checks for the shared slide and the illustrated joining guide.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_LIB || "playwright");
const root = path.resolve(__dirname, "..");
const origin = "https://preview.invalid";

async function run(browser, width, lang, mode) {
  const phone = width < 800;
  const page = await browser.newPage({
    viewport: {width, height: 900}, hasTouch: phone, isMobile: phone,
    reducedMotion: mode === "reduce" ? "reduce" : "no-preference"
  });
  const errors = [];
  page.setDefaultTimeout(10000);
  page.on("pageerror", err => errors.push(err.message));
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const file = path.resolve(root, "." + decodeURIComponent(url.pathname));
    if (!file.startsWith(root + path.sep) || !fs.statSync(file, {throwIfNoEntry:false})?.isFile()) return route.abort();
    return route.fulfill({path: file});
  });
  if (mode === "fallback") await page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS);
    CSS.supports = (...args) => !args[0].includes("interpolate-size") && supports(...args);
  });
  const get = s => page.locator(s);
  const press = s => phone ? get(s).tap() : get(s).click();
  const fits = async () => {
    const bad = await page.evaluate(() => {
      // The li::after arrows occupy the gaps between columns.
      const nodes = [...document.querySelectorAll("#process a, .auth-flow li > *, .chat-command")];
      const results = nodes.filter(n => n.clientWidth && n.scrollWidth > n.clientWidth + 1).map(n => n.innerText);
      if (document.documentElement.scrollWidth > innerWidth + 1) results.push(location.href);
      return results;
    });
    assert.deepEqual(bad, [], width + "px " + lang);
  };
  try {
    await page.goto(origin + "/server-join.html?lang=" + lang + (phone ? "#process-title" : "#process"));
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await get(".process-section,.process-grid").count(), 0);
    assert.equal(await get("#gateways .community-card").count(), 2);
    const paths = await get("#process a").evaluateAll(links => links.map(link => {
      const url = new URL(link.href);
      url.searchParams.delete("lang");
      return url.pathname + url.search + url.hash;
    }));
    assert.deepEqual(paths, [
      "/server-help.html?article=common-questions#binding", "/server-download.html",
      "/help/launcher-import.html", "/help/launcher-import.html#join-auth-title"
    ]);
    await fits();
    await press("#process-title");
    await page.waitForURL(/article=common-questions.*#binding$/);
    assert.equal(await get("#binding .auth-flow li").count(), 3);
    assert.equal(await get("#binding-screenshots img").count(), 3);
    assert.ok(await get('#binding a[href*="server-guide.html"][href$="#07"]').isVisible());
    assert.match(await get("#binding").innerText(), /\/mc bind[\s\S]*\/register[\s\S]*\/login/);
    await fits();
    await press("[data-language-toggle]");
    await fits();
    assert.equal(await get("html").getAttribute("data-site-lang"), lang === "en" ? "zh" : "en");

    // Observe the actual box and text positions, including the first frame of
    // the first opening. Chromium omits ::details-content from getAnimations().
    const result = await page.evaluate(async () => {
      const a = document.querySelector("#public-nickname"), b = document.querySelector("#first-zip");
      const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
      const top = d => d.getBoundingClientRect().top;
      const click = d => d.firstElementChild.click();
      const gap = d => top(d.lastElementChild) - d.firstElementChild.getBoundingClientRect().bottom;
      const sample = async (d, open) => {
        const frames = [];
        const start = performance.now();
        click(d);
        do {
          await frame();
          const height = d.clientHeight - d.firstElementChild.offsetHeight;
          const full = d.lastElementChild.offsetHeight;
          frames.push([height, gap(d)]);
          if (open ? height === full && Math.abs(gap(d)) < .01 : !d.open && !height) break;
        } while (performance.now() - start < 4000);
        return frames;
      };
      a.scrollIntoView({block:"center", behavior:"instant"});
      await frame(); await frame();
      const down = await sample(a, true), up = await sample(a, false);
      await sample(a, true);
      b.scrollIntoView({block:"center", behavior:"instant"});
      await frame(); await frame();
      const start = top(b);
      await sample(b, true);
      await frame(); await frame();
      const held = Math.abs(top(b) - start);
      const accordion = !a.open && b.open;
      // Reverse twice before the previous transitions finish.
      click(b); await frame(); click(b); await frame(); click(b); await frame(); click(b);
      const extra = b.lastElementChild.appendChild(document.createElement("p"));
      extra.textContent = "Dynamic content ".repeat(35);
      return {down, up, held, accordion};
    });
    const {down, up, held, accordion} = result;
    assert.ok(accordion && held <= 2, JSON.stringify({width, mode, held, accordion}));
    assert.ok(down.at(-1)[0] > 0 && up.at(-1)[0] === 0);
    for (const frames of [down, up]) {
      if (mode === "reduce") assert.equal(frames.length, 1);
      else assert.ok(frames.some(([h, y]) => h > 0 && h < down.at(-1)[0] && y < -.01), JSON.stringify(frames));
    }
    await page.setViewportSize({width: phone ? width + 40 : width - 100, height: 820});
    await page.waitForFunction(() => {
      const d = document.getElementById("first-zip");
      return d.open && Math.abs(d.getBoundingClientRect().bottom - d.lastElementChild.getBoundingClientRect().bottom - 1) < 1;
    });
    await get("#first-zip summary").press("Space");
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.waitForFunction(() => !document.getElementById("first-zip").open);
    await get("#first-zip summary").press("Enter");
    assert.equal(await get("#first-zip[open]").count(), 1);
    await fits();
    assert.deepEqual(errors, []);
    console.log(width, lang, mode, "slide, reversal, accordion, resize, keyboard and joining links OK");
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_PATH || undefined});
  try {
    for (const args of [[1280,"zh","native"], [390,"en","native"], [820,"zh","fallback"], [320,"en","reduce"]])
      await run(browser, ...args);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
