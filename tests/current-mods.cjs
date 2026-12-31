// Exercise the rendered catalog offline. Local HTML, including the help template, is the source.
const {chromium} = require(process.env.PLAYWRIGHT_LIB || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const history = JSON.parse(fs.readFileSync(path.join(root,'assets/mod-catalog/client-history.json')));
const current = history.releases.at(-1);
const base = 'https://preview.invalid/';
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.json':'application/json'};
(async () => {
  const browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_PATH || undefined});
  try {
    for (const [width,lang] of [[390,'zh'],[1366,'en']]) {
      const p = await browser.newPage({viewport:{width,height:880},reducedMotion:'reduce'});
      const errors = [];
      p.on('pageerror',err => errors.push(err.message));
      p.setDefaultTimeout(6000);
      await p.route('**/*', route => {
        const url = route.request().url();
        if (!url.startsWith(base)) return route.abort();
        const file = path.resolve(root,'.'+decodeURIComponent(new URL(url).pathname));
        if (!file.startsWith(root+path.sep) || !fs.existsSync(file)) return route.abort();
        return route.fulfill({path:file,contentType:types[path.extname(file)]});
      });
      await p.goto(base+'server-mods.html?lang='+lang);
      const cat = await p.evaluate(() => window.MOTIQUIES_MOD_CATALOG);
      assert.deepEqual(cat.map(m => m.file+' '+m.sha256).sort(),current.mods.map(m => m.file+' '+m.sha256).sort());
      assert.equal(await p.locator('#mod-catalog-grid .catalog-item').count(),current.jarCount);
      const ids = new Set(cat.map(m => m.id));
      const entries = await p.locator('[data-mod-ids], [data-component]').evaluateAll(nodes =>
        nodes.flatMap(n => (n.dataset.modIds || n.dataset.component).split(/[ ,]+/)));
      for (const id of entries) assert(ids.has(id),'Missing mod '+id);
      for (const m of cat) assert(m.descriptionZh && m.descriptionEn,'Missing description for '+m.id);
      assert.equal(await p.locator('#gameplay kbd').count(),0);
      assert.doesNotMatch(await p.locator('#gameplay').innerText(),/按住|按 F[17-9]|Press F[17-9]|3\.4\.3/);
      assert.match(await p.locator('#mineastr').innerText(),/Index-Translate.*Gemma 4/);
      await p.locator('#mod-catalog-search').fill('Index-Translate');
      assert.equal(await p.locator('#mod-catalog-grid .catalog-item').count(),1);
      assert.match(await p.locator('#mod-catalog-grid').innerText(),/MineAstr/);
      assert(await p.evaluate(() => document.documentElement.scrollWidth<=innerWidth));
      // Operational guidance belongs in Help. Recipe references stay with their mods.
      const guides = await p.locator('.gameplay-area a[href]').evaluateAll(nodes => nodes
        .map(node => node.getAttribute('href'))
        .filter(href => /^(?:help\/|server-help\.html)/.test(href) && !href.startsWith('server-help.html?article=gameplay-recipes')));
      assert.deepEqual(guides, []);
      assert.equal(await p.locator('#key-guide, .quick-controls, .gameplay-area kbd').count(),0);
      await p.goto(base+'server-help.html?lang='+lang);
      const link = await p.locator('#help-routes a[href*="#key-guide"]').getAttribute('href');
      await p.goto(base+link.replace('?article=', '?lang='+lang+'&article='));
      const keys = p.locator('#key-guide');
      await keys.waitFor({state:'visible'});
      assert.equal(await keys.locator('.quick-controls article').count(),3);
      for (const key of ['C','X','V','F1','F7','F8']) assert((await keys.locator('kbd').allInnerTexts()).includes(key));
      await keys.locator('a[href*="#voice-chat"]').click();
      await p.locator('#voice-chat[open] .faq-answer').waitFor({state:'visible'});
      assert(await p.evaluate(() => document.documentElement.scrollWidth<=innerWidth));
      await p.goto(base+'server-help.html?lang='+lang);
      const route = p.locator('#help-routes');
      await route.waitFor();
      assert.equal(await route.locator('article').count(),3);
      const pc = route.locator('[data-install-pc]');
      assert((await pc.getAttribute('href')).endsWith(lang==='zh'?'#pcl-title':'#prism-title'));
      if (lang==='zh') assert.doesNotMatch(await route.innerText(),/Prism/);
      const search = p.locator('#help-search-input');
      await search.fill('F7');
      assert(await route.isHidden());
      assert(await p.locator('[data-help-card]:visible').count()>0);
      await search.clear();
      assert(await route.isVisible());
      assert(await p.evaluate(() => document.documentElement.scrollWidth<=innerWidth));
      const paths = await route.locator('a').evaluateAll(nodes => nodes.map(n => n.href));
      for (const href of paths) {
        const url = new URL(href);
        url.searchParams.set('lang',lang);
        assert.equal(url.origin,new URL(base).origin);
        await p.goto(url.href, {waitUntil:'domcontentloaded'});
        await p.locator(url.hash || 'body').first().waitFor({state:'visible'});
      }
      for (const page of ['index.html','server.html','server-history.html']) {
        await p.goto(base+page+'?lang='+lang,{waitUntil:'domcontentloaded'});
        assert.match(await p.locator('body').innerText(),/Index-Translate.*Gemma 4/);
      }
      assert.deepEqual(errors,[]);
      console.log(lang,width,current.id,cat.length,'mods, sources, translation and controls OK');
      await p.close();
    }
  } finally {await browser.close();}
})().catch(e => {console.error(e); process.exitCode=1;});
