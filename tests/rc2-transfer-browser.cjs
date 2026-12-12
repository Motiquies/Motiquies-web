// Usage: node tests/rc2-transfer-browser.cjs <folder with the two original ZIPs> <official local mod file>
// Requires Playwright and Chrome. Only serves the assets and files under test to localhost.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const crypto = require('node:crypto');
const { chromium } = require('playwright');
const web = path.resolve(__dirname,'..');
const js = fs.readFileSync(path.join(web,'assets/rc2-prepare.js'),'utf8');
const packs = JSON.parse(js.split('const packs = ')[1].split('\n};')[0]+'}');
const ranges = [];
const server = http.createServer((req,res)=>{
  const p = req.url.split('?')[0];
  const pack = Object.values(packs).find(m=>p==='/downloads/'+m.name);
  if (pack) {
    const file = path.join(process.argv[2],pack.name);
    const start = req.headers.range ? Number(req.headers.range.slice(6,-1)) : 0;
    ranges.push(start);
    if (!start) {
      // Drop the first response after a full verified block and a partial second one.
      res.writeHead(200, {'Content-Type':'application/zip','Cache-Control':'no-store'});
      fs.createReadStream(file,{end:10*1048576-1}).pipe(res);
    } else {
      res.writeHead(206, {
        'Content-Type':'application/zip', 'Content-Length':pack.length-start,
        'Content-Range':'bytes '+start+'-'+(pack.length-1)+'/'+pack.length
      });
      fs.createReadStream(file,{start}).pipe(res);
    }
    return;
  }
  if (!/^\/(server-download\.html|assets\/[a-zA-Z0-9_.\/-]+)$/.test(p) || p.includes('..')) {
    res.writeHead(404).end();
    return;
  }
  const type = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css'}[path.extname(p)];
  if (type) res.setHeader('Content-Type',type);
  fs.createReadStream(path.join(web,p)).on('error',()=>res.writeHead(404).end()).pipe(res);
});

async function main() {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    const page = await browser.newPage();
    const origin = 'http://127.0.0.1:'+server.address().port;
    const jar = fs.readFileSync(process.argv[3]);
    await page.route('**/*',r=>{
      const u = new URL(r.request().url());
      if (u.origin===origin) return r.continue();
      if (u.pathname.endsWith('.jar')) return r.fulfill({body:jar,headers:{'Access-Control-Allow-Origin':'*'}});
      return r.abort();
    });
    page.on('pageerror',error=>console.error(error.message));
    await page.goto(origin+'/server-download.html');
    for (const [kind,m] of Object.entries(packs)) {
      const width = kind==='standard'?360:1360;
      await page.setViewportSize({width,height:900});
      const card = page.locator('article').filter({has:page.locator('[data-prepare="'+kind+'"]')}).last();
      const button = card.locator('[data-prepare]');
      const status = card.locator('[data-prep-status]');
      const saved = page.waitForEvent('download',{timeout:180000});
      await button.click();
      await status.locator('progress[value="8388608"]').waitFor({timeout:15000});
      const retry = await status.innerText();
      assert.match(retry,/8\.00 \/ [\d.]+ MiB/);
      assert.match(retry,/重试|Retrying/);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth), width);
      const downloaded = await saved;
      assert.equal(downloaded.suggestedFilename(),m.name.replace('.zip','-Local.zip'));
      const hash = crypto.createHash('sha256');
      for await (const data of fs.createReadStream(await downloaded.path())) hash.update(data);
      assert.equal(hash.digest('hex'),m.hash);
      assert.deepEqual(ranges.splice(0),[0,8388608]);
      await downloaded.delete();
      console.log(kind,width,'retry and output checksum OK',retry);
    }
  } finally { await browser.close(); }
}
main().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
