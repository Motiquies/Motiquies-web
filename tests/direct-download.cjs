// Run with node tests/direct-download.cjs and Playwright installed.
// Requests for release files are intercepted. CI never fetches a real client.
const {chromium} = require(process.env.PLAYWRIGHT_LIB || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const history = JSON.parse(fs.readFileSync(path.join(root, 'assets/mod-catalog/client-history.json')));
const current = history.releases.at(-1).id;
const packs = ['CurseForge', 'PCL2-portable'].map(kind => 'Motiquies-' + current + '-' + kind);
const china = 'https://322142.xyz/d/' + ['对外', '独家资源', 'MC服务器客户端'].map(encodeURIComponent).join('/') + '/';
const github = 'https://github.com/Motiquies/Motiquies-web/releases/download/v' + current + '/';
const site = 'https://preview.invalid/';
const types = {'.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'application/javascript', '.json':'application/json'};
(async () => {
  const browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_PATH || undefined});
  try {
    for (const mobile of [false, true]) {
      const c = await browser.newContext({acceptDownloads:true, isMobile:mobile, hasTouch:mobile,
        viewport:{width:mobile?390:1440, height:880}});
      const page = await c.newPage();
      page.setDefaultTimeout(8000);
      const transfers = [], calls = [], errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.route('**/*', route => {
        const url = route.request().url();
        calls.push(url);
        if (url.startsWith(china) || url.startsWith(github)) {
          transfers.push(url);
          return route.fulfill({status:200, contentType:'application/octet-stream',
            headers:{'Content-Disposition':'attachment; filename="' + url.split('/').pop() + '"'}, body:'archive-fixture'});
        }
        if (!url.startsWith(site)) return route.abort();
        const file = path.resolve(root, '.' + new URL(url).pathname);
        if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.abort();
        return route.fulfill({path:file, contentType:types[path.extname(file)]});
      });
      await page.goto(site+'server-download.html?lang=zh', {waitUntil:'domcontentloaded'});
      assert.equal(await page.locator('.release-entry.is-current h3').innerText(), current);
      assert.equal(await page.locator('#release-3-5-1 .release-changes').isVisible(), true);
      const expected = [];
      for (const name of packs) {
        const primary = page.locator('a[href="'+github+name+'.zip"]');
        assert.equal(await primary.count(), 1);
        assert(await primary.evaluate(a => a === a.parentElement.firstElementChild));
        assert.match(await primary.innerText(), /GitHub 下载/);
        assert.equal(await page.locator('#release a[href*="322142.xyz"]').count(), 0);
        for (const url of [github+name+'.zip', github+name+'.sha256']) {
          const a = page.locator('a[href="'+url+'"]');
          assert.equal(await a.count(), 1);
          if (await a.getAttribute('target') === '_blank') {
            assert.match(await a.getAttribute('rel'), /\bnoopener\b/);
          }
          const event = page.waitForEvent('download');
          await a.click();
          const item = await event;
          assert.equal(item.suggestedFilename(), url.split('/').pop());
          assert.equal(item.url(), url);
          assert.equal(await item.failure(), null);
          assert.equal(fs.readFileSync(await item.path(),'utf8'),'archive-fixture');
          expected.push(url);
        }
      }
      assert.equal(await page.locator('[data-prepare],[data-prep-status],a[data-original]').count(), 0);
      assert(!calls.some(k => /rc2-(routes|prepare)|\.jar(\?|$)|rc2-route=/.test(k)));
      assert.deepEqual(transfers, expected);
      const archives = page.locator('details.release-archive');
      const controls = page.locator('.archive-toggle');
      assert.equal(await page.locator('.release-archive[open]').count(), 0);
      assert.equal(await page.locator('#release-3-5-0 .release-changes').isVisible(), true);
      await controls.click();
      assert.equal(await page.locator('.release-archive[open]').count(), await archives.count());
      const historyItems = page.locator('.release-archive .release-changes li');
      assert((await historyItems.count()) >= 129);
      assert(await historyItems.evaluateAll(rows => rows.every(row =>
        row.querySelector('.text-zh')?.textContent.trim() && row.querySelector('.text-en')?.textContent.trim())));
      assert.match(await page.locator('#release-2-2-2').innerText(), /MCSync.*已终止/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      await controls.click();
      assert.equal(await page.locator('.release-archive[open]').count(), 0);
      await archives.first().locator('summary').press('Enter');
      assert(await page.locator('#release-3-4-3 .release-changes').isVisible());
      await page.evaluate(() => {location.hash = 'release-1-0-0';});
      await page.locator('#release-1-0-0 .release-changes').waitFor({state:'visible'});
      await page.goto(site+'server-download.html?lang=en#release-3-4-0-rc3');
      await page.locator('#release-3-4-0-rc3 .release-changes').waitFor({state:'visible'});
      assert.match(await controls.innerText(), /Expand all/);
      assert.equal(await page.locator('#release-3-4-0-rc3 .release-changes .text-zh').first().isVisible(), false);
      assert.deepEqual(errors, []);
      console.log(mobile?'phone':'desktop',current,transfers.length,'direct downloads');
      await c.close();
    }
  } finally { await browser.close(); }
})().catch(e => {console.error(e); process.exitCode=1;});
