// Serve the checkout in memory. Block remote media, including chapter preloads.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_LIB || "playwright");
const root = path.resolve(__dirname, "..");
const origin = "https://preview.invalid";

async function test(browser, width) {
  const phone = width < 800;
  const page = await browser.newPage({
    viewport: { width, height: 900 }, reducedMotion: "reduce",
    hasTouch: phone, isMobile: phone
  });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.setDefaultTimeout(6000);
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const file = path.resolve(root, "." + decodeURIComponent(url.pathname));
    if (!file.startsWith(root + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return route.abort();
    return route.fulfill({ path: file });
  });
  const get = s => page.locator(s);
  const press = s => phone ? get(s).tap() : get(s).click();
  async function fits() {
    const bad = await page.evaluate(() => {
      const elements = document.querySelectorAll(".g-mainlink,.g-moment,.lab-return a,[data-help-card] .site-actions a");
      const overflow = [...elements].filter(n => n.clientWidth && n.scrollWidth > n.clientWidth + 2);
      const names = overflow.map(e => e.innerText);
      if (document.documentElement.scrollWidth > innerWidth + 1) names.push(location.href);
      return names;
    });
    assert.deepEqual(bad, [], width + "px");
  }
  try {
    await page.goto(origin + "/server-guide.html?lang=en#01A");
    await get(".g-blurb").waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.match(await get(".g-eyebrow").innerText(), /Video in Chinese/);
    assert.equal(await get(".g-chapters h3").innerText(), "Chapters");
    for (const scope of [".g-blurb", ".g-practice"]) {
      assert.match(await get(scope + " .g-mainlink").innerText(), /Trace pop-ups and uninstall apps/);
    }
    await fits();

    // Catch misaligned arrays and wrong-language results for every chapter.
    if (!phone) {
      const missing = await page.evaluate(() => {
        const input = document.getElementById("g-q"), failed = [];
        for (const e of window.MQ_LESSONS.episodes) {
          if (e.chapters.length !== e.chaptersEn.length) failed.push(e.k);
          e.chapters.forEach(([, zh], i) => {
            const en = e.chaptersEn[i];
            if (!en || !en.trim() || /[\u4e00-\u9fff]/.test(en)) failed.push([e.k, en]);
            for (const q of [en, zh]) {
              input.value = q;
              input.dispatchEvent(new Event("input"));
              const rows = document.querySelectorAll("#g-results .g-entry");
              const found = [...rows].some(row =>
                row.querySelector(".g-id").textContent === e.k &&
                row.querySelector("small")?.textContent.endsWith(" · " + en));
              if (!found) failed.push([e.k, q, en]);
            }
          });
        }
        return failed;
      });
      assert.deepEqual(missing, []);
    }
    const q = get("#g-q");
    await q.fill("12C 超时先看维护公告");
    assert.match(await get("#g-results .g-entry").first().innerText(), /0:42 · Check maintenance notices first/);
    await q.fill("support.log");
    assert.match(await get("#g-results .g-entry").first().innerText(), /2:59 · Check support\.log/);
    await q.fill("01A 卸载 360 ZIP");
    assert.match(await get("#g-results .g-entry").first().innerText(), /10:42 · Uninstall 360 ZIP/);
    await q.press("Enter");
    await page.waitForURL(/#01A\/-\/642$/);
    const current = get(".g-moment[aria-current=time] span");
    await current.filter({ hasText: "Uninstall 360 ZIP" }).waitFor();
    assert.equal(await current.innerText(), "Uninstall 360 ZIP");
    await press("[data-language-toggle]");
    assert.match(await current.innerText(), /360 压缩/);
    assert.match(page.url(), /#01A\/-\/642$/);
    await q.fill("Uninstall 360 ZIP");
    assert.match(await get("#g-results .g-entry").first().innerText(), /10:42 · 例一/);
    await press("#g-results .g-reset");
    assert.equal(await q.inputValue(), "");
    assert.equal(await get("#g-results").isVisible(), false);
    await press(".g-back");
    await get("#help-search-input").fill("01A 卸载");
    const entry = '[data-help-card] a[href*="software-practice.html"]';
    assert.equal(await get(entry).innerText(), "弹窗排查与软件卸载");
    await fits();
    await press(entry);
    await get("[data-vlc-lab]").waitFor();
    assert.equal(await get("h1").innerText(), "弹窗排查与软件卸载");
    assert.match(await get(".content-lede").first().innerText(), /不能检测本机/);
    await fits();
    await press("[data-language-toggle]");
    assert.match(await page.title(), /Trace pop-ups and uninstall apps/);
    assert.match(await get("#vlc-help").innerText(), /can’t inspect your PC/);
    await fits();
    if (phone) await press('[data-vlc-pick="vlc"]');
    else await get("[data-vlc-grip]").dragTo(get("[data-vlc-board]"), {
      targetPosition: { x: (await get("[data-vlc-board]").boundingBox()).width * .8, y: 32 }
    });
    await get('[data-vlc-note="vlc"]').waitFor();
    await press("[data-vlc-again]");
    await get('[data-vlc-note="open"]').waitFor();
    if (phone) await press('[data-window-target="B"]');
    else await get("[data-finder-drag]").dragTo(get('[data-window-target="B"]'));
    await get('[data-answer="B"]').waitFor();
    await press("[data-finder-reset]");
    await get('[data-answer="first"]').waitFor();
    assert.equal(await get("[data-os-quiz]").count(), 6);
    await press("#origin-q-1 .os-pick:nth-of-type(2)");
    assert.equal(await get(".os-total").innerText(), "1 of 6 answered");
    assert.ok(await get("#origin-q-1 .os-reason[open]").count());
    await press("[data-os-next]");
    await get("#origin-q-2").waitFor();
    await fits();
    for (const [lang, term, id, expected] of [
      ["en", "maintenance", "maintenance", /official Motiquies QQ group[\s\S]*Discord[\s\S]*back online/],
      ["zh", "维护公告", "maintenance", /QQ 正式群[\s\S]*Discord[\s\S]*等管理员通知[\s\S]*无需重装/],
      ["en", "CPU", "utilization", /0.8 seconds[\s\S]*clock speed[\s\S]*busiest engine[\s\S]*75%/],
      ["zh", "资源利用率", "utilization", /0.8 秒[\s\S]*频率[\s\S]*最忙[\s\S]*75%/]
    ]) {
      await page.goto(origin + "/server-help.html?lang=" + lang);
      await get("#help-search-input").fill(term);
      await press(`[data-help-card] a[href$="#${id}"]`);
      await get("#" + id).waitFor();
      const region = id === "maintenance" ? get("#maintenance") : get('section[aria-labelledby="utilization"]');
      assert.match(await region.innerText(), expected);
      await fits();
    }
    for (const lang of ["en", "zh"]) {
      await page.goto(origin + "/server-help.html?lang=" + lang);
      await get("#help-search-input").fill("BakaXL");
      const desktop = get("[data-help-card] [data-install-pc]");
      const primary = lang === "en" ? "prism" : "pcl";
      assert((await desktop.getAttribute("href")).endsWith("#" + primary + "-title"));
      await press('[data-help-card] a[href$="#bakaxl-title"]');
      const group = get('[data-platform="bakaxl"]');
      await group.waitFor();
      assert.equal(await get("[data-platform]:visible").count(), 1);
      assert.equal(await group.locator(".article-step").count(), 4);
      const text = await group.innerText();
      for (const token of ["BakaXL 4.0.4", "Motiquies-3.5.2-CurseForge.zip", "安装为新实例", "安装完成"]) {
        assert.ok(text.includes(token), token);
      }
      assert.match(text, lang === "en" ? /didn’t sign in/ : /未测试账号登录/);
      await fits();
      await page.goto(origin + "/help/launcher-import.html?lang=" + lang + "#prism-title");
      await get('[data-platform="' + primary + '"]').waitFor();
      assert.equal(await get("[data-platform]:visible").count(), 1);
      if (lang === "en") {
        const english = await get('[data-platform="prism"]').innerText();
        assert.match(english, /import only[\s\S]*Finish[\s\S]*Add Instance[\s\S]*Ungrouped/);
      } else {
        assert.equal(await get('[data-platform="prism"]').isVisible(), false);
        assert.match(page.url(), /#pcl-title$/);
      }
      await fits();
    }
    assert.deepEqual(errors, []);
    console.log(width, "bilingual search, chapter links, guide demos, resets, quiz and help articles OK");
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    for (const width of [1440, 320]) await test(browser, width);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
