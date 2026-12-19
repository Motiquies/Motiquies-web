// NODE_PATH points to a local installation of Playwright.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const packs=['CurseForge','PCL2-portable'].map(s=>'Motiquies-3.4.0-RC4B-'+s+'.zip');
(async()=>{
  const browser=await chromium.launch({headless:true});
  const releases='https://github.com/Motiquies/Motiquies-web/releases/download/v3.4.0-RC4B/';
  const local=n=>'/downloads/'+n.replace('CurseForge','Standard');
  const mirror='https://322142.xyz/d/%E5%AF%B9%E5%A4%96/%E7%8B%AC%E5%AE%B6%E8%B5%84%E6%BA%90/MC%E6%9C%8D%E5%8A%A1%E5%99%A8%E5%AE%A2%E6%88%B7%E7%AB%AF/';
  const transfers=[];
  const server=require('node:http').createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
    if(packs.some(n=>url.pathname===local(n))){
      transfers.push(url.pathname);
      res.setHeader('Content-Type','application/zip');
      return res.end('archive-fixture');
    }
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){
      res.writeHead(404);return res.end();
    }
    const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css'};
    res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  try {
    for(const mobile of [false,true]) {
      transfers.length=0;
      const c=await browser.newContext({acceptDownloads:true,isMobile:mobile,hasTouch:mobile,viewport:{width:mobile?390:1440,height:880}});
      const calls=[];
      const page=await c.newPage();
      page.setDefaultTimeout(7000);
      page.on('request',r=>calls.push(r.url()));
      await page.route(/^https:\/\//,async r=>{
        const url=r.request().url();
        const name=packs.find(n=>url===releases+n);
        if(!name)return r.abort();
        transfers.push(url);
        return r.fulfill({status:200,headers:{'Content-Disposition':'attachment; filename="'+name+'"','Content-Type':'application/zip'},body:'archive-fixture'});
      });
      await page.goto(origin+'/server-download.html',{waitUntil:'domcontentloaded'});
      for(const name of packs){
        const first=page.locator('a[href="'+mirror+name+'"]');
        assert.equal(await first.count(),1);
        assert(await first.evaluate(a=>a===a.parentElement.firstElementChild));
        assert.equal(await first.getAttribute('rel'),'noopener noreferrer');
        const button=page.locator('a[href="'+local(name).slice(1)+'"]');
        assert.equal(await button.count(),1);
        const started=page.waitForEvent('download');
        await button.click();
        const archive=await started;
        assert.equal(archive.suggestedFilename(),name);
        assert.equal(archive.url(),origin+local(name));
        assert.equal(fs.readFileSync(await archive.path(),'utf8'),'archive-fixture');
        const direct=page.locator('a[href="'+releases+''+name+'"]');
        assert.equal(await direct.count(),1);
        const got=page.waitForEvent('download');
        await direct.first().click();
        const item=await got;
        assert.equal(item.suggestedFilename(),name);
        assert.equal(item.url(),releases+name);
        assert.equal(await item.failure(),null);
        assert.equal(fs.readFileSync(await item.path(),'utf8'),'archive-fixture');
      }
      assert.equal(await page.locator('[data-prepare],[data-prep-status],a[data-original]').count(),0);
      assert(!calls.some(k=>/rc2-(routes|prepare)|\.jar(\?|$)|rc2-route=/.test(k)));
      assert.deepEqual(transfers,packs.flatMap(n=>[local(n),releases+n]));
      for(const file of ['help/launcher-import.html','server-help.html','server-download.html']){
        assert(!/(Local\.zip|data-prepare|rc2-prepare|rc2-routes|原包直下|选择已下载的 JAR)/i.test(fs.readFileSync(path.join(root,file),'utf8')));
      }
      console.log(mobile?'phone':'desktop','both ZIPs download directly');
      await c.close();
    }
  }finally{server.close();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
