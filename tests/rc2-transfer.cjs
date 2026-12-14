// node --test tests/rc2-transfer.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHash, webcrypto } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const js = fs.readFileSync(path.join(__dirname, '../assets/rc2-prepare.js'), 'utf8');
const size = 8*1024*1024;
const zip = Buffer.concat([Buffer.alloc(size, 1), Buffer.alloc(1027, 2)]);
const digest = b => createHash('sha256').update(b).digest('hex');
const pack = {length:zip.length, chunks:[digest(zip.subarray(0,size)),digest(zip.subarray(size))]};
const main = 'https://main.invalid/file.zip';
const mirror = 'https://mirror.invalid/file.zip';
const rest = zip.subarray(size);
const range = 'bytes '+size+'-'+(zip.length-1)+'/'+zip.length;

function response(parts, contentRange, length) {
  const headers = new Headers();
  if (contentRange) headers.set('Content-Range', contentRange);
  if (length) headers.set('Content-Length', String(length));
  const body = {getReader: () => ({async read(){
    if (!parts.length) return {done:true};
    const value = parts.shift();
    if (value instanceof Error) throw value;
    return {value};
  }})};
  return {ok:true,status:contentRange?206:200,headers,body};
}

function run(replies, alternate, diskError = false, extra={}, spec=pack) {
  const writes = [], calls = [], live = new Set(), updates = [];
  let idleTimers = 0;
  const ctx = {
    AbortController, crypto:webcrypto, performance, ...extra,
    fetch:async (url, opts)=>{
      calls.push([url,opts.headers.Range]);
      const r = replies.shift();
      if (r instanceof Error) throw r;
      return typeof r==='function' ? r() : r;
    },
    setTimeout(fn, ms){
      if (ms < 30000) { fn(); return; } // fast backoff
      live.add(++idleTimers);
      return idleTimers;
    },
    clearTimeout(id){ live.delete(id); },
  };
  const code = js.slice(js.indexOf('const blockSize ='),js.indexOf("document.addEventListener('click', async event",js.indexOf('const blockSize =')));
  vm.runInNewContext(code, ctx);
  const writer = {async write(b){if (diskError) throw Error('disk full'); writes.push(Buffer.from(b));}};
  const transfer = ctx.downloadPack(spec, writer, main, alternate, (...args)=>updates.push(args));
  return {transfer,calls,writes,live,updates,idle:()=>idleTimers};
}

test('partial chunk lost during network failure resumes at the verified boundary',async ()=>{
  const t = run([response([zip.subarray(0,size+123), Error('reset')]),response([rest],range)],mirror);
  await t.transfer;
  assert.deepEqual(t.calls,[[mirror,undefined],[main,'bytes='+size+'-']]);
  assert.deepEqual(Buffer.concat(t.writes),zip);
  assert.equal(t.live.size,0);
});

test('200 ignoring Range rechecks and skips the original prefix',async ()=>{
  const t = run([response([zip.subarray(0,size)]),response([zip])]);
  await t.transfer;
  assert.deepEqual(t.writes.map(x=>x.length),[size,rest.length]);
  assert.deepEqual(Buffer.concat(t.writes),zip);
});

test('damaged mirror leaves only trusted chunks and is removed',async ()=>{
  const t = run([response([zip.subarray(0,size),Buffer.alloc(rest.length)]),response([rest],range)],mirror);
  await t.transfer;
  assert.deepEqual(t.calls,[[mirror,undefined],[main,'bytes='+size+'-']]);
  assert.deepEqual(Buffer.concat(t.writes),zip);
});

for (const [name,fixture] of [
  ['wrong offset',()=>response([rest],range.replace(String(size),'0'))],
  ['wrong length',()=>response([rest],range,rest.length+1)],
  ['wrong hash',()=>response([Buffer.alloc(rest.length)],range)],
  ['wrong prefix',()=>response([Buffer.alloc(size),rest])],
]) test(name+' on the original ZIP cannot trigger unchecked download',async ()=>{
  const t = run([response([zip.subarray(0,size)]),fixture()]);
  await assert.rejects(t.transfer,/original rejected/);
  assert.equal(t.calls.length,2);
  assert.equal(t.writes.length,1);
  assert.equal(t.live.size,0);
});

test('resets the idle deadline on every read rather than every verified block',async ()=>{
  const parts = [];
  for (let i=0; i<zip.length; i+=65536) parts.push(zip.subarray(i,i+65536));
  const count = parts.length;
  const t = run([response(parts)],'http://insecure.invalid/file.zip');
  await t.transfer;
  assert.deepEqual(t.calls,[[main,undefined]]);
  assert.equal(t.idle(),1+count);
  assert.equal(t.live.size,0);
});

test('bounded failures and writer errors',async ()=>{
  const t = run(Array(9).fill(Error('offline')));
  await assert.rejects(t.transfer,/exhausted/);
  assert.equal(t.calls.length,4);
  const d = run([response([zip])],mirror,true);
  await assert.rejects(d.transfer);
  assert.equal(d.calls.length,1);
});

const desktop = {navigator:{connection:{effectiveType:'4g'},userAgent:'Windows NT 10.0',maxTouchPoints:10}};
const head = () => response([zip.subarray(0,size)],'bytes 0-'+(size-1)+'/'+zip.length);
test('weak link, data saver and low memory use a single stream',async()=>{
  for (const nav of [{connection:{effectiveType:'3g'}},{connection:{saveData:true}},{deviceMemory:2}]){
    const t = run([response([zip])],null,false,{navigator:nav});
    await t.transfer;
    assert.deepEqual(t.calls,[[main,undefined]]);
  }
});
test('a slow first block switches to a single open-ended request',async()=>{
  let now = 0;
  const t = run([head(),response([rest],range)],null,false,{...desktop,performance:{now:()=>now+=13000}});
  await t.transfer;
  assert.deepEqual(t.calls,[[main,'bytes=0-8388607'],[main,'bytes=8388608-']]);
  assert.deepEqual(Buffer.concat(t.writes),zip);
});
test('a 200 response to the initial range uses that body without redownloading',async()=>{
  const t = run([response([zip])],null,false,desktop);
  await t.transfer;
  assert.deepEqual(t.calls,[[main,'bytes=0-8388607']]);
  assert.deepEqual(Buffer.concat(t.writes),zip);
});
test('bad concurrent block drops mirror, starts alternate at signed prefix',async()=>{
  const bad = response([Buffer.alloc(rest.length)],range);
  const t = run([head(),bad,response([rest],range)],mirror,false,desktop);
  await t.transfer;
  assert.deepEqual(t.calls,[[mirror,'bytes=0-8388607'],[mirror,'bytes=8388608-8389634'],[main,'bytes=8388608-']]);
  assert.deepEqual(Buffer.concat(t.writes),zip);
  assert.equal(t.live.size,0);
});
test('out-of-order completion keeps writes ordered, and progress counts bytes only once',async()=>{
  const pages=[1,2,3,4].map(n=>Buffer.alloc(size,n));
  const spec={length:size*4,chunks:pages.map(digest)};
  const readers = pages.map((b,i)=>()=>response([b],'bytes '+(size*i)+'-'+(size*i+size-1)+'/'+spec.length));
  const second=readers[1];
  readers[1]=async()=>{await new Promise(resolve=>setTimeout(resolve,75)); return second();};
  const t = run(readers,null,false,desktop,spec);
  await t.transfer;
  assert.deepEqual(t.writes.map(digest),spec.chunks);
  const counts=t.updates.map(u=>u[0]);
  assert.deepEqual(counts,[0,size,size*2,size*3,size*4]);
  assert.ok(t.updates.some(u=>u[2]===3));
  assert.equal(t.live.size,0);
  for (const userAgent of ['Android 13','Macintosh']) {
    const mobile = {navigator:{...desktop.navigator,userAgent},innerWidth:1280};
    const replies = pages.map((b,i)=>()=>response([b],'bytes '+(size*i)+'-'+(size*i+size-1)+'/'+spec.length));
    const limited = run(replies,null,false,mobile,spec);
    await limited.transfer;
    assert.equal(Math.max(...limited.updates.map(u=>u[2]||0)),2);
  }
});
