const name='starlight-gifts-v1';
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 const path=req.url.slice(self.registration.scope.length).split('?')[0];
 if(!/^(?:index\.html|love\.html|gift-\d\.jpg|tree\.webmanifest|(?:moon|dream|spring)\.mp3)?$/.test(path))return;
 const page=!path||path.endsWith('.html');
 const key=new URL(path==='index.html'?'':path,self.registration.scope).href;
 e.respondWith((async()=>{
  const c=await caches.open(name),hit=await c.match(key);
  if(page){
    try{
      const ctrl=new AbortController();
      if(hit)setTimeout(()=>ctrl.abort(),2800);
      const r=await fetch(req,{signal:ctrl.signal});
      if(r.ok){await c.put(key,r.clone()).catch(()=>{});return r}
      return hit||r;
    }catch(err){if(hit)return hit;throw err}
  }
  if(!hit){
    const r=await fetch(req);
    if(r.status===200&&!req.headers.has('range'))await c.put(key,r.clone()).catch(()=>{});
    return r;
  }
  const m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range')||'');
  if(!m)return hit;
  const blob=await hit.blob(),a=Number(m[1]),b=Math.min(blob.size-1,m[2]?Number(m[2]):blob.size-1);
  if(a>b)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
  return new Response(blob.slice(a,b+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(b-a+1),'Content-Range':'bytes '+a+'-'+b+'/'+blob.size}});
 })());
});
