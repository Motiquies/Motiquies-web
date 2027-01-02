// Offline regression test. Run with node tests/download-help.cjs and Playwright.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_LIB || 'playwright');

const root = path.resolve(__dirname, '..');
const site = 'https://preview.invalid/';
const current = JSON.parse(fs.readFileSync(path.join(root, 'assets/mod-catalog/client-history.json'))).releases.at(-1);
const anchors = [
  'requirements', 'requirements-title', 'install', 'install-title',
  'replace-updater', 'replace-updater-title', 'automatic-updater-title',
  'bring-data-title', 'retry-legacy-updater', 'recover-updates', 'manual-updater-title'
];
const types = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css' };

async function layout(page, selector) {
  assert.deepEqual(await page.locator(selector).evaluate(root => {
    const overflow = Array.from(root.querySelectorAll('p, li, h1, h2, h3, summary, a, code'))
      .filter(el => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2);
    if (document.documentElement.scrollWidth > innerWidth) overflow.push(document.documentElement);
    return overflow.map(el => el.tagName + ' ' + el.innerText.slice(0, 40));
  }), []);
}

(async () => {
  const browser = await chromium.launch({headless: true, executablePath: process.env.CHROMIUM_PATH || undefined});
  try {
    for (const width of [1440, 390, 320]) {
      const page = await browser.newPage({ viewport: {width, height: 880}, isMobile: width < 600, reducedMotion: 'reduce' });
      page.setDefaultTimeout(5000);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.origin + '/' !== site) return route.abort();
        const file = path.resolve(root, '.' + url.pathname);
        if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.abort();
        return route.fulfill({path: file, contentType: types[path.extname(file)]});
      });
      for (const lang of ['zh', 'en']) {
        const en = lang === 'en';
        const download = site + 'server-download.html?lang=' + lang;
        await page.goto(download + '#release');
        assert.equal(await page.locator('#release .content-card').count(), 2);
        assert.equal(await page.locator('#release a[href$=".apk"]').count(), 2);
        assert.equal(await page.locator('#install, #requirements, #replace-updater, #recover-updates').count(), 0);
        assert.match(await page.locator('#release').innerText(), en ? /System requirements/ : /配置要求/);
        const [{sha, bytes, file}, portable] = await page.locator('.download-checksum').evaluateAll(items => items.map(el => ({
          sha: el.querySelector('code').textContent.trim().toLowerCase(),
          bytes: Number(el.querySelector('.download-checksum-label').textContent.split('·').at(-1).replace(/\D/g, '')),
          file: el.querySelector('.release-filename code').textContent.trim()
        })));
        assert.deepEqual([sha, bytes, file], [current.archiveSha256, current.archiveBytes, current.archive]);
        assert.equal(portable.file, 'Motiquies-' + current.id + '-PCL2-portable.zip');
        if (current.id === '3.5.2') {
          assert.equal(portable.sha, '3853299a5f434ac9689b15984d406daeec81d4f1bc84b4a3822c5144c2a2312f');
          assert.equal(portable.bytes, 771836749);
        }
        if (current.id === '3.5.1') {
          assert.equal(portable.sha, 'd228f4e47af1c91334841a7246d1324c2c8d20df7a7c31c839771518fb2e2dc8');
          assert.equal(portable.bytes, 771753281);
        }
        await layout(page, '#release');
        await page.locator('#release [href*="article=download-help"][href$="#install"]').click();
        await page.locator('#download-help').waitFor();
        assert.equal(new URL(page.url()).searchParams.get('lang'), lang);
        assert.equal(await page.locator('h1').innerText(), en ? 'Installation and updates' : '安装与更新');
        assert.equal(await page.locator('#download-help .upgrade-recovery a[href$=".sha256"]').count(), 2);
        assert.match(await page.locator('#launcher-update-state summary').innerText(), /HMCL/);
        await page.locator('#download-help summary').evaluateAll(nodes => nodes.forEach(node => node.click()));
        await layout(page, '#download-help');
        await page.goto(site + 'server-help.html?lang=' + lang);
        for (const [query, target] of [[en ? 'minimum RAM' : '最低配置', 'requirements'], [en ? 'retry rollback' : '更新器', 'replace-updater'], ['HMCL hold', 'replace-updater']]) {
          await page.locator('#help-search-input').fill(query);
          assert(await page.locator('[data-help-card] [href*="article=download-help"][href$="#' + target + '"]').isVisible());
        }
        for (const anchor of anchors) {
          await page.goto(download + '#' + anchor, {waitUntil: 'commit'});
          await page.locator('#download-help #' + anchor).waitFor();
          const url = new URL(page.url());
          assert.equal(url.pathname, '/server-help.html');
          assert.equal(url.searchParams.get('lang'), lang);
          assert.equal(url.searchParams.get('article'), 'download-help');
          assert.equal(url.hash, '#' + anchor);
          if (anchor === 'recover-updates' || anchor === 'manual-updater-title') {
            await page.locator('#' + anchor + '[open] .faq-answer').waitFor();
          }
        }
        console.log(width, lang, anchors.length, 'bookmarks, search, layout and checksums OK');
      }
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
