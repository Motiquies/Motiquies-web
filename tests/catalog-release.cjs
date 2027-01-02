// Offline check for the public client list. See the project history for actual JAR pins.
const { chromium } = require(process.env.PLAYWRIGHT_LIB || 'playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const root = path.resolve(__dirname, '..');
const history = JSON.parse(fs.readFileSync(path.join(root, 'assets/mod-catalog/client-history.json')));
const release = history.releases.at(-1);
const entries = new Map(release.mods.map(mod => [mod.id,mod]));
const types = {'.js':'application/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const base = 'https://preview.invalid/';
async function test(browser, width, lang) {
  const page = await browser.newPage({ viewport:{ width, height:880 }, reducedMotion:'reduce' });
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.route('**/*',route=>{
    const url = route.request().url();
    if (!url.startsWith(base)) return route.abort();
    const file = path.resolve(root,'.'+decodeURIComponent(new URL(url).pathname));
    if (!file.startsWith(root+path.sep) || !fs.existsSync(file)) return route.abort();
    return route.fulfill({ path:file, contentType:types[path.extname(file)] });
  });
  await page.goto(base+'server-mods.html?lang='+lang);
  const cat = await page.evaluate(()=>window.MOTIQUIES_MOD_CATALOG);
  assert.equal(cat.length,release.jarCount);
  assert.deepEqual(new Set(cat.map(m=>m.id)),new Set(entries.keys()));
  const heading = await page.locator('.catalog-heading').innerText();
  assert(heading.includes(release.id));
  assert(heading.includes(String(release.mods.filter(m=>m.origin==='override').length)));
  assert.match(heading,lang==='en'?/client mod list/i:/客户端模组清单/);
  // The open/hover fill spans the full summary. Keep its label inset and
  // aligned with the card, even when the optional count is absent.
  const disclosures = await page.locator('details.project-disclosure').evaluateAll(rows => rows.map(row => {
    const summary = row.querySelector('summary');
    const label = [...summary.children].find(el => el.offsetWidth);
    const inset = () => label.getBoundingClientRect().left - summary.getBoundingClientRect().left;
    const prior = row.open;
    row.open = false;
    const closed = inset();
    row.open = true;
    const opened = inset();
    const card = row.querySelector('.adaptation-item strong');
    const offset = card.getBoundingClientRect().left - label.getBoundingClientRect().left;
    const panel = card.closest('.adaptation-item');
    const group = panel.parentElement;
    const seam = group.getBoundingClientRect().top - summary.getBoundingClientRect().bottom;
    const columns = getComputedStyle(group).gridTemplateColumns.split(' ').length;
    const gap = parseFloat(getComputedStyle(group).rowGap);
    const joined = getComputedStyle(panel).boxShadow === 'none'
      && parseFloat(getComputedStyle(panel).borderTopLeftRadius) === 0
      && parseFloat(getComputedStyle(row).borderLeftWidth) > 0;
    const trailing = parseFloat(getComputedStyle(summary).paddingRight);
    const overflow = summary.scrollWidth - summary.clientWidth;
    row.open = prior;
    return { closed, opened, offset, trailing, overflow, seam, columns, gap, joined };
  }));
  assert(disclosures.length > 0);
  for (const d of disclosures) {
    assert(d.closed >= 16 && d.trailing >= 16 && d.overflow <= 1, JSON.stringify(d));
    assert(Math.abs(d.closed - d.opened) < 1 && Math.abs(d.offset) <= 1, JSON.stringify(d));
    assert(d.joined && Math.abs(d.seam) < 1 && d.gap === 0, JSON.stringify(d));
    assert.equal(d.columns, width <= 620 ? 1 : 2);
  }
  const grid = page.locator('#mod-catalog-grid');
  const cards = await grid.locator('.catalog-item').evaluateAll(nodes => nodes.map(n=>({
    id:n.dataset.modId, text:n.textContent, title:n.title,
    sources:[n,...n.querySelectorAll('a')].filter(a=>a.href).map(a=>a.href),
  })));
  assert.equal(cards.length,release.jarCount);
  for (const [index,mod] of cat.entries()) {
    const spec=entries.get(mod.id);
    for (const field of ['version','file','sha256','modIds','origin']) assert.deepEqual(mod[field],spec[field],mod.id+' '+field);
    assert(mod.descriptionZh && mod.descriptionEn,mod.id);
    const card=cards[index];
    assert.equal(card.id,mod.id);
    assert.equal(card.title,mod.file);
    assert(card.text.includes(mod.version),mod.id);
    assert(card.text.includes(lang==='zh'?mod.descriptionZh:mod.descriptionEn),mod.id);
    if (mod.icon) assert(fs.existsSync(path.join(root,mod.icon)),mod.icon);
    for (const key of ['website','upstreamWebsite']) {
      if (mod[key]) {
        assert(mod[key].startsWith('https://'),mod.id);
        assert(card.sources.includes(new URL(mod[key]).href),mod.id+' '+mod[key]);
      }
    }
  }
  const related = await page.locator('[data-mod-ids], [data-component]').evaluateAll(nodes =>
    nodes.flatMap(n=>(n.dataset.modIds || n.dataset.component).split(/[ ,]+/)));
  for (const id of related) assert(entries.has(id),id+' is absent from this client');
  const copy=await page.locator('#gameplay').innerText();
  assert.doesNotMatch(copy,/3\.4\.3|3\.5\.0|Restaurant Workpoint|\bF[1789]\b|按住|手动更新步骤/);
  assert.match(await page.locator('#mineastr').innerText(),/Index-Translate.*Gemma 4/);
  const controls = await page.locator('.gameplay-area a[href]').evaluateAll(nodes => nodes
    .map(n=>n.getAttribute('href')).filter(h=>/^(?:help\/|server-help\.html)/.test(h) && !h.startsWith('server-help.html?article=gameplay-recipes')));
  assert.deepEqual(controls,[]);
  const search=page.locator('#mod-catalog-search');
  for (const [query,id] of [['Index-Translate','mineastr'],['voicechat_api','voicechat'],['ironssablecompat','ironssablecompat'],['motiquies_restaurant_archive','motiquies_restaurant_archive']]) {
    await search.fill(query);
    assert.equal(await grid.locator('.catalog-item').count(),1,query);
    assert.equal(await grid.locator('.catalog-item').getAttribute('data-mod-id'),id);
  }
  await search.fill('motiquies_restaurant_workpoint');
  assert.equal(await grid.locator('.catalog-item').count(),0);
  await search.clear();
  assert.equal(await grid.locator('.catalog-item').count(),release.jarCount);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'layout overflow');
  assert.deepEqual(errors,[]);
  console.log(lang,width,release.id,cat.length,'entries checked, including bilingual descriptions, visible sources, IDs and filters');
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
  try {
    for (const width of [390,1366]) for (const lang of ['zh','en']) await test(browser,width,lang);
  } finally { await browser.close(); }
})().catch(err=>{console.error(err); process.exitCode=1;});
