// Static app shell: no caching of external feeds, personal accounts or streams.
const PREFIX = 'apex-shell:' + new URL(self.registration.scope).pathname + ':';
const CACHE = PREFIX + '830fee0344a9';
const ROOT = new URL('./index.html', self.registration.scope).href;
const ASSETS = ['./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'].map(x=>new URL(x,self.registration.scope).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    // Network first so replacing the HTML on Pages takes effect. Offline fallback only for app routes.
    if (url.pathname !== new URL(self.registration.scope).pathname && url.pathname !== new URL(ROOT).pathname) return;
    event.respondWith(fetch(request).then(response => {
      if (response.ok) {const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(ROOT,copy)));}
      return response;
    }).catch(()=>caches.match(ROOT)));
  } else if (ASSETS.includes(url.href)) {
    event.respondWith(fetch(request).catch(()=>caches.match(request)));
  }
});
