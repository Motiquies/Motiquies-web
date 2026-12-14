// node tests/rc2-routes-browser.cjs path/to/original.jar [screenshot.png] [path/to/original-standard.zip]
// Both website origins are simulated in Chrome. No requests leave the browser.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const web=path.resolve(__dirname,'..');
const jar=fs.readFileSync(process.argv[2]);
const block=Buffer.alloc(8388608);
const length=JSON.parse(fs.readFileSync(path.join(web,'assets/rc2-prepare.js'),'utf8').split('const packs = ')[1].split('\n};')[0]+'}').standard.length;
if(process.argv[4]){
  assert.equal(fs.statSync(process.argv[4]).size,length);
  const fd=fs.openSync(process.argv[4],'r');
  try{assert.equal(fs.readSync(fd,block,0,block.length,0),block.length);}finally{fs.closeSync(fd);}
}
const origins=['https://motiquies.yuchan.moe','https://mc.yzstu.top'];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await b.newPage({viewport:{width:390,height:844}});
  const logs=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const req=route.request(),u=new URL(req.url());
    if(!origins.includes(u.origin))return route.abort();
    if(u.pathname.endsWith('.zip')){
      const range=req.headers().range;
      logs.push([u.host,range]);
      if(range==='bytes=0-131071'){
        if(u.origin===origins[0])await pause(350);
        return route.fulfill({status:206,headers:{'Content-Range':'bytes 0-131071/'+length},body:Buffer.alloc(131072)});
      }
      if(u.origin===origins[1]) {
        if(process.argv[4] && range==='bytes=0-8388607'){
          return route.fulfill({status:206,headers:{'Content-Range':'bytes 0-8388607/'+length},body:block});
        }
        return route.abort();
      }
      await pause(450);
      return route.fulfill({status:200,body:Buffer.alloc(32)});
    }
    const f=path.join(web,u.pathname);
    if(!f.startsWith(web+path.sep)||!fs.existsSync(f))return route.abort();
    return route.fulfill({path:f});
  });
  await page.goto(origins[0]+'/server-download.html');
  await page.evaluate(()=>{
    Object.defineProperty(navigator,'connection',{configurable:true,value:{effectiveType:'4g'}});
  });
  const card=page.locator('article').filter({has:page.locator('[data-prepare=standard]')}).last();
  await card.locator('[data-prepare]').click();
  const input=card.locator('input[type=file]'),status=card.locator('[data-prep-status]');
  await input.waitFor({state:'attached'});
  await input.setInputFiles({name:'wrong.jar',mimeType:'application/java-archive',buffer:Buffer.alloc(jar.length)});
  await page.waitForFunction(()=>document.body.innerText.includes('校验失败'));
  assert.equal(logs.length,0);
  await input.setInputFiles(process.argv[2]);
  await status.locator('progress').waitFor({timeout:16000});
  if(process.argv[3])await card.screenshot({path:process.argv[3]});
  await page.waitForFunction(()=>document.body.innerText.includes('原包校验失败'),null,{timeout:14000});
  const zip=logs.filter(r=>r[1]!=='bytes=0-131071');
  assert.deepEqual(zip[0],['mc.yzstu.top','bytes=0-8388607']);
  if(process.argv[4]){
    assert.deepEqual(zip.slice(1,3).map(r=>r[1]).sort(),['bytes=16777216-25165823','bytes=8388608-16777215']);
    assert.deepEqual(zip[3],['motiquies.yuchan.moe','bytes=8388608-']);
  }else assert.deepEqual(zip[1],['motiquies.yuchan.moe',undefined]);
  assert.equal(await page.locator('iframe').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Blocked JAR sources, rejected wrong SHA, accepted original JAR, fastest route, failover, rejected bad ZIP, frame disposal OK',logs);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
