const C='balanco-v2';
const FILES=['./','index.html','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
/* rede primeiro, cache quando não há internet */
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true})));
});

/* notificações push */
self.addEventListener('push',e=>{
  let d={title:'Balanço',body:'Tens um lembrete.',url:'./'};
  try{d={...d,...e.data.json()}}catch(_){if(e.data)d.body=e.data.text()}
  e.waitUntil(self.registration.showNotification(d.title,{
    body:d.body,tag:d.tag||'balanco',icon:'icon-192.png',badge:'icon-192.png',data:{url:d.url||'./'}
  }));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=new URL(e.notification.data?.url||'./',self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){if(c.url.startsWith(self.registration.scope)&&'focus'in c)return c.focus()}
    return clients.openWindow(url);
  }));
});
