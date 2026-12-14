// Public, fixed RC2 ZIPs only. Each official origin reads its own download
// endpoint. A private channel carries a stream with backpressure to the parent.
(() => {
  const origins = ['https://motiquies.yuchan.moe','https://mc.yzstu.top'];
  if (!origins.includes(location.origin)) return;
  const peer = origins.find(o => o !== location.origin);
  const files = ['Motiquies-3.4.0-RC3-CurseForge.zip','Motiquies-3.4.0-RC3-PCL2-portable.zip'];
  const probe = 'bytes=0-131071';
  const zipBlock = /^bytes=(\d{1,9})-(\d{1,9})$/;
  const options = (range,signal) => ({
    credentials:'omit', referrerPolicy:'no-referrer', redirect:'error',
    headers:range ? {Range:range} : {}, signal
  });
  if (parent !== window && location.search === '?rc2-route=1') {
    window.addEventListener('message',async e=>{
      const port=e.ports[0];
      if (e.origin !== peer || e.source !== parent || !port || !e.data) return;
      const {name,range}=e.data;
      if (!files.includes(name) || typeof range!=='string') return;
      if (range && range!==probe && !/^bytes=\d{1,9}-$/.test(range)) {
        const chunk=zipBlock.exec(range);
        if (!chunk || Number(chunk[1])%8388608 || Number(chunk[2])<Number(chunk[1]) ||
            Number(chunk[2])-Number(chunk[1])>=8388608) return;
      }
      const ctrl=new AbortController();
      port.onmessage=()=>ctrl.abort();
      try {
        const res=await fetch('/downloads/'+name,options(range,ctrl.signal));
        if (!res.ok || !res.body) throw Error('zip');
        const headers={};
        for (const h of ['Content-Range','Content-Length']) {
          if (res.headers.has(h)) headers[h]=res.headers.get(h);
        }
        port.postMessage({status:res.status,headers,stream:res.body},[res.body]);
      } catch {
        ctrl.abort();
        port.postMessage({failed:true});
      }
    });
    parent.postMessage('rc2-route-ready',peer);
    return;
  }
  if (parent !== window) return;
  window.openRc2Route = async function(name){
    if (!files.includes(name)) return;
    const frame=document.createElement('iframe');
    frame.hidden=true;
    frame.title='Motiquies ZIP';
    frame.referrerPolicy='no-referrer';
    frame.src=peer+'/server-download.html?rc2-route=1';
    const ready=await new Promise(resolve=>{
      function finish(ok) {
        clearTimeout(limit);
        window.removeEventListener('message',receive);
        resolve(ok);
      }
      function receive(e){
        if(e.origin===peer && e.source===frame.contentWindow && e.data==='rc2-route-ready') finish(true);
      }
      const limit=setTimeout(()=>finish(false),3800);
      window.addEventListener('message',receive);
      document.body.append(frame);
    });
    if (!ready) {frame.remove();return;}
    function remote(range,signal) {
      return new Promise((resolve,reject)=>{
        const {port1,port2}=new MessageChannel();
        const fail=()=>reject(Error('route'));
        port1.onmessageerror=fail;
        port1.onmessage=({data})=>{
          if (!data.stream || data.failed) return fail();
          try {resolve(new Response(data.stream,{status:data.status,headers:data.headers}));}
          catch {fail();}
        };
        signal.addEventListener('abort',()=>{port1.postMessage('stop');port1.close();fail();},{once:true});
        frame.contentWindow.postMessage({name,range},peer,[port2]);
      });
    }
    const ctrl=new AbortController();
    const timeout=setTimeout(()=>ctrl.abort(),4200);
    async function timeRoute(other) {
      const t=performance.now();
      try {
        const res=await (other ? remote(probe,ctrl.signal) : fetch('/downloads/'+name,options(probe,ctrl.signal)));
        if(res.status!==206 || !/^bytes 0-131071\/\d+$/.test(res.headers.get('Content-Range'))) {
          if(res.body) res.body.cancel().catch(()=>{});
          return Infinity;
        }
        return (await res.arrayBuffer()).byteLength===131072 ? performance.now()-t : Infinity;
      } catch {return Infinity;}
    }
    const [direct,alt]=await Promise.all([timeRoute(false),timeRoute(true)]);
    clearTimeout(timeout);
    ctrl.abort();
    if (!Number.isFinite(alt)) {frame.remove();return;}
    return {
      url:peer+'/downloads/'+name, first:alt<direct,
      request:(start,signal,end)=>remote(start||end!=null?'bytes='+start+'-'+(end??''):'',signal),
      close:()=>frame.remove()
    };
  };
})();
