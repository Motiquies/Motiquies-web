// Local only. The player gets a network error on demand, no remote videos are fetched.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT_LIB || 'playwright');

const root = path.resolve(__dirname, '..');
const base = 'https://preview.invalid/';
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml'
};
async function test(browser, width, reduced) {
  const mobile = width < 800;
  const page = await browser.newPage({
    viewport: { width, height: mobile ? 850 : 940 },
    isMobile: mobile, hasTouch: mobile, reducedMotion: reduced ? 'reduce' : 'no-preference'
  });
  page.setDefaultTimeout(5000);
  const errors = [];
  let mediaRequests = 0;
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.resourceType() === 'media') mediaRequests++;
    if (url.origin + '/' !== base) return route.abort();
    const file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return route.abort();
    return route.fulfill({path: file, contentType: types[path.extname(file)]});
  });
  const get = selector => page.locator(selector);
  const press = async selector => mobile ? get(selector).tap() : get(selector).click();
  const checkLayout = async () => {
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
    if (reduced) assert.equal(await page.evaluate(() =>
      document.getAnimations().some(a => a.effect?.target?.closest?.('main') && a.effect.getTiming().duration > 1)), false);
  };
  try {
    await page.goto(base + 'server-help.html?lang=zh');
    await checkLayout();
    assert.equal(await get('.help-watch .site-play').count(), 1);
    if (!mobile) {
      await get('.help-watch').hover();
      await get('.help-watch.site-pointer-hover').waitFor();
      assert.match(await get('.help-watch').evaluate(e => getComputedStyle(e,'::before').transitionTimingFunction), /cubic-bezier/);
    }
    await press('a.help-watch');
    await page.waitForURL('**/server-guide.html*');
    await get('.g-route').first().waitFor();
    assert.equal(await get('.g-route.site-row-fx').count(), 4);
    assert.equal(await get('#g-directory .g-entry').count(), 27);
    assert.equal(await get('.g-trail .action-link.site-button-fx').count(), 4);
    // Lesson links need a full-size action, not the fixed height used by the language switch.
    const lessonActions = get('.g-jump-text');
    assert.ok(await lessonActions.count());
    for (const link of await lessonActions.all()) {
      if (!(await link.isVisible())) continue;
      const placement = await link.evaluate(e => {
        const rect = node => node.getBoundingClientRect();
        const [n,t,b] = [e.querySelector('.g-id'),e.querySelector('.g-name'),e].map(rect);
        return {
          full: e.matches('.action-link.site-button-fx:not(.site-utility-fx)'),
          centered: Math.abs(n.left+t.right-b.left-b.right) < 2 &&
            Math.abs(t.top+t.bottom-b.top-b.bottom) < 2 &&
            Math.abs(n.top+n.bottom-b.top-b.bottom) < 2,
          visible: n.right < t.left && t.height <= b.height && e.scrollWidth <= e.clientWidth+1
        };
      });
      assert.deepEqual(placement, {full:true,centered:true,visible:true});
    }
    const checkNumber = async locator => assert.deepEqual(await locator.evaluate(e => {
      const number = e.querySelector('.g-route-num');
      const style = getComputedStyle(number);
      return [style.backgroundColor, style.backgroundImage, getComputedStyle(number,'::before').content,
        getComputedStyle(number,'::after').content, style.color === 'rgb(255, 255, 255)'];
    }), ['rgba(0, 0, 0, 0)', 'none', 'none', 'none', false]);
    assert.ok(await page.evaluate(() => {
      if (!CSS.supports('corner-shape: squircle')) return true;
      const shape = q => getComputedStyle(document.querySelector(q)).getPropertyValue('corner-shape');
      return ['squircle','superellipse(2)'].includes(shape('.g-screen')) && shape('.g-start-symbol') !== shape('.g-screen');
    }));
    await checkNumber(get('.g-route').first());
    if (!mobile) {
      const pc = get('.g-route').first();
      const before = await pc.locator('.g-route-num').evaluate(n => getComputedStyle(n).color);
      await pc.hover();
      await page.waitForFunction(old => {
        const el = document.querySelector('.g-route.site-pointer-hover .g-route-num');
        return el && getComputedStyle(el).color !== old;
      }, before);
      await checkNumber(pc);
      await get('.g-route').nth(1).hover();
      await get('.g-route.site-pointer-hover').waitFor();
      await get('.g-route').nth(1).focus();
      await page.keyboard.press('Enter');
    } else await get('.g-route').nth(1).tap();
    await page.waitForURL(/#06\/1$/);
    await get('[data-lesson="06"][aria-current=step]').waitFor();
    await checkNumber(get('.g-route[aria-pressed=true]'));
    // Check the actual boxes, including inherited article styles and the highlighted first row.
    const spaces = await page.evaluate(() => {
      const rect = q => document.querySelector(q).getBoundingClientRect();
      const list = rect('.g-times'), heading = rect('.g-chapters > .g-sectionline');
      const left = rect('.g-chapters h3').left;
      const route = rect('.g-route');
      return {
        chapters: list.top - heading.bottom, offset: Math.abs(list.left - left),
        start: route.width ? route.top - rect('.g-routes > .g-sectionline').bottom : null,
        count: document.querySelector('.g-chapters .g-sub').textContent,
        items: document.querySelectorAll('.g-times > li').length
      };
    });
    assert.ok(spaces.chapters >= 13.9 && spaces.chapters < 21 && spaces.offset <= 1);
    assert.ok(spaces.start === null || spaces.start >= 13.9);
    assert.ok(spaces.count.includes(String(spaces.items)) && spaces.items > 0);
    if (!mobile) {
      assert.equal(await get('.g-route[aria-pressed=true]').evaluate(e =>
        document.activeElement === e && e.offsetTop === parseFloat(e.parentElement.style.getPropertyValue('--row-y'))), true);
    }
    const next = get('.g-step[data-lesson="08"]');
    const item = await next.elementHandle();
    await press('.g-step[data-lesson="08"]');
    await get('[data-lesson="08"][aria-current=step]').waitFor();
    assert.equal(await item.evaluate(e => e.isConnected), true);
    await checkLayout();
    const frame = get('.g-frame img');
    const initial = await frame.getAttribute('src');
    await press('.g-walk-tabs .g-tool:nth-child(2)');
    assert.notEqual(await frame.getAttribute('src'), initial);
    await press('.g-explain .g-zoom-open');
    await get('dialog[open] .g-dismiss').waitFor();
    await press('dialog[open] .g-scale');
    assert.equal(await get('dialog[open] .g-scale').getAttribute('aria-pressed'), 'true');
    await press('dialog[open] .g-dismiss');
    await get('dialog[open]').waitFor({state:'detached'});
    await get('#g-q').fill('日志');
    await get('#g-results .g-entry').first().waitFor();
    if (!mobile) {
      await get('#g-results .g-entry').first().hover();
      await get('#g-results .site-pointer-hover').waitFor();
    }
    await get('#g-q').press('Escape');
    assert.equal(await get('#g-results').isVisible(), false);
    assert.equal(mediaRequests, 0);
    await press('#g-find');
    await get('.g-issue').nth(5)[mobile ? 'tap' : 'click']();
    await page.waitForURL(/#10A$/);
    await checkLayout();
    await press('[data-language-toggle]');
    await get('html[data-site-lang=en] .g-route').first().waitFor({state:'attached'});
    assert.equal(await get('#g-directory .g-entry').count(), 27);
    await checkLayout();
    assert.equal(mediaRequests, 0);
    await press('.g-start');
    await get('.g-media-error .action-link').first().waitFor();
    assert.ok(mediaRequests > 0);
    await press('.g-back');
    await page.waitForURL(/server-help\.html.*#topics$/);
    await get('#help-search-input').fill('ZIP');
    assert.ok(await get('[data-help-card]:visible').count() > 0);
    await get('#help-search-input').fill('no_match_543210');
    assert.equal(await get('[data-help-card]:visible').count(), 0);
    await get('#help-search-input').fill('');
    await checkLayout();
    await page.goBack();
    await get('.g-app').waitFor();
    await checkLayout();
    await press('.nav-links a[href*="server-download.html"]');
    await page.waitForURL(/server-download\.html/);
    await get('main').waitFor();
    await page.goBack();
    await get('.g-app').waitFor();
    await checkLayout();
    assert.deepEqual(errors, []);
    console.log(width, reduced ? 'reduced' : 'motion', 'routes, keyboard/tap, chapters, search, error recovery, navigation OK');
  } finally { await page.close(); }
}
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath:process.env.CHROMIUM_PATH || undefined });
  try {
    for (const width of [1440, 390, 320]) await test(browser, width, width === 320);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
