const key='giliran-kita-v5'
const assets=['/finish.css','/studio.css','/illustrations.js','/games.js','/kiki.png','/','/index.html','/site.css','/admin.css','/player.css','/app.js','/store.js','/player.js','/admin.js','/tools.js','/icons.js','/ui.js','/logo.svg','/nunito.woff2','/rara.svg']
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('giliran-kita-')&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(url.origin!==location.origin||!assets.includes(url.pathname)||e.request.method!=='GET')return
 if(['/kiki.png','/nunito.woff2'].includes(url.pathname)){
  e.respondWith(caches.open(key).then(async cache=>await cache.match(url.pathname)||fetch(e.request)))
  return
 }
 e.respondWith(fetch(e.request).then(async res=>{
  if(res.ok)await (await caches.open(key)).put(url.pathname,res.clone())
  return res
 }).catch(()=>caches.match(url.pathname)))
})
