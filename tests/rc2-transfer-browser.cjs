// Usage: node tests/rc2-transfer-browser.cjs <folder with the two original ZIPs> <official local mod file>
// Requires Playwright and Chrome. Only serves the assets and files under test to localhost.
// Set RC2_BENCH=1 to compare 1 vs 2/3 simultaneous requests with a 32 MiB/s cap per response.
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
const bench = process.env.RC2_BENCH === '1';
let active=0, peak=0, started=0, finished=0;
async function capped(file,start,end,res) {
  const timer = require('node:timers/promises');
  const stream = fs.createReadStream(file,{start,end,highWaterMark:262144});
  let sent = 0;
  const since = performance.now();
  peak = Math.max(peak,++active);
  if (!started) started = since;
  try {
    for await (const data of stream) {
      sent += data.length;
      await timer.setTimeout(Math.max(0,1000*sent/33554432+since-performance.now()));
      if (res.destroyed) break;
      if (!res.write(data)) await require('node:events').once(res,'drain');
    }
    res.end();
  } finally {
    active--;
    finished = performance.now();
  }
}
const server = http.createServer((req,res)=>{
  const p = req.url.split('?')[0];
  const pack = Object.values(packs).find(m=>p==='/downloads/'+m.name);
  if (pack) {
    const file = path.join(process.argv[2],pack.name);
    const [,from,to] = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range)||[];
    const start = Number(from||0);
    ranges.push(start);
    if (bench) {
      const end = Number(to||pack.length-1);
      if (from) res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+pack.length);
      res.writeHead(from?206:200, {'Content-Type':'application/zip','Cache-Control':'no-store','Content-Length':end-start+1});
      capped(file,start,end,res).catch(e=>res.destroy(e));
      return;
    }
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
    for (const [kind,m] of Object.entries(packs)) for (const serial of bench?[true,false]:[false]) {
      if (process.env.RC2_ONLY && process.env.RC2_ONLY!==kind) continue;
      peak=started=finished=0;
      const width = kind==='standard'?360:1360;
      await page.setViewportSize({width,height:900});
      await page.evaluate(onlyOne=>{
        Object.defineProperty(navigator,'connection',{configurable:true,value:{saveData:onlyOne,effectiveType:'4g'}});
      },serial);
      const card = page.locator('article').filter({has:page.locator('[data-prepare="'+kind+'"]')}).last();
      const button = card.locator('[data-prepare]');
      const status = card.locator('[data-prep-status]');
      const saved = page.waitForEvent('download',{timeout:180000});
      saved.catch(()=>{});
      await button.click();
      const goal = width===360?2:3;
      if (bench) await status.filter({hasText:serial?/MiB/:new RegExp(goal+' 路并行')}).waitFor({timeout:15000}).catch(async e=>{
        console.log('status',await status.innerText(),{peak,requests:ranges.length});
        throw e;
      });
      else await status.locator('progress[value="8388608"]').waitFor({timeout:15000});
      const retry = await status.innerText();
      if (!bench) {
        assert.match(retry,/8\.00 \/ [\d.]+ MiB/);
        assert.match(retry,/重试|Retrying/);
      }
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth), width);
      const downloaded = await saved;
      assert.equal(downloaded.suggestedFilename(),m.name.replace('.zip','-Local.zip'));
      const hash = crypto.createHash('sha256');
      for await (const data of fs.createReadStream(await downloaded.path())) hash.update(data);
      assert.equal(hash.digest('hex'),m.hash);
      if (bench) {
        const starts = serial ? [0] : m.chunks.map((_,i)=>8388608*i);
        assert.deepEqual(ranges.splice(0).sort((a,b)=>a-b),starts);
        assert.equal(peak,serial?1:goal);
        console.log({kind,peak,seconds:((finished-started)/1000).toFixed(2),
          MiBs:(1000*m.length/1048576/(finished-started)).toFixed(2),requests:starts.length});
      } else assert.deepEqual(ranges.splice(0),[0,8388608]);
      await downloaded.delete();
      console.log(kind,width,'output checksum OK',retry);
    }
  } finally { await browser.close(); }
}
main().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
