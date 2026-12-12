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

function run(replies, alternate, diskError = false) {
  const writes = [], calls = [], live = new Set();
  let idleTimers = 0;
  const ctx = {
    AbortController, crypto:webcrypto,
    fetch:async (url, opts)=>{
      calls.push([url,opts.headers.Range]);
      const r = replies.shift();
      if (r instanceof Error) throw r;
      return r;
    },
    setTimeout(fn, ms){
      if (ms < 60000) { fn(); return; } // fast backoff
      live.add(++idleTimers);
      return idleTimers;
    },
    clearTimeout(id){ live.delete(id); },
  };
  const code = js.slice(js.indexOf('const blockSize ='),js.indexOf("document.addEventListener('click', async event",js.indexOf('const blockSize =')));
  vm.runInNewContext(code, ctx);
  const writer = {async write(b){if (diskError) throw Error('disk full'); writes.push(Buffer.from(b));}};
  const transfer = ctx.downloadPack(pack, writer, main, alternate, ()=>{});
  return {transfer,calls,writes,live,idle:()=>idleTimers};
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
