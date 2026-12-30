// Static shell: F1 JSON uses network + in-app last-good snapshot; no service worker cache for feeds.
const PREFIX = 'apex-shell:' + new URL(self.registration.scope).pathname + ':';
const CACHE = PREFIX + 'f0e0d7c5904e';
const ROOT = new URL('./index.html', self.registration.scope).href;
const SHELL = ['./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'].map(x=>new URL(x,self.registration.scope).href);
const PHOTOS = ["./gallery/rb-01.jpg","./gallery/rb-02.jpg","./gallery/rb-03.jpg","./gallery/rb-04.jpg","./gallery/rb-05.webp","./gallery/rb-06.jpg","./gallery/rb-07.jpg","./gallery/rb-08.jpg","./gallery/rb-09.webp","./gallery/rb-10.jpg","./gallery/rb-11.jpg","./gallery/rb-12.jpg","./gallery/rb-13.webp","./gallery/rb-14.jpg","./gallery/rb-15.webp","./gallery/rb-16.jpg","./gallery/rb-17.webp","./gallery/rb-18.jpg","./gallery/rb-19.webp","./gallery/rb-20.jpg","./gallery/rb-21.webp","./gallery/rb-22.jpg","./gallery/rb-23.webp","./gallery/rb-24.webp","./gallery/rb-25.webp","./gallery/rb-26.webp","./gallery/rb-27.webp","./gallery/rb-28.webp","./gallery/rb-29.webp","./gallery/rb-30.webp","./gallery/rb-31.webp","./gallery/rb-32.webp","./gallery/car-01.webp","./gallery/car-02.webp","./gallery/car-03.webp","./gallery/car-04.webp","./gallery/car-05.webp","./gallery/car-06.webp","./gallery/car-07.webp","./gallery/car-08.webp","./gallery/car-09.webp","./gallery/car-10.webp","./gallery/new-car-01.webp","./gallery/new-car-02.webp","./gallery/new-car-03.webp","./gallery/new-car-04.webp","./gallery/new-car-05.webp","./gallery/new-car-06.webp","./gallery/new-car-07.webp","./gallery/new-car-08.webp","./gallery/new-car-09.webp","./gallery/new-moment-10.webp","./gallery/new-moment-11.webp","./gallery/new-moment-12.webp","./gallery/new-moment-13.webp","./gallery/new-moment-14.webp","./gallery/new-moment-15.webp","./gallery/new-moment-16.webp","./gallery/new-moment-17.webp","./gallery/new-moment-18.webp","./gallery/new-provided-01.webp","./gallery/new-provided-02.webp","./gallery/new-provided-03.webp","./gallery/new-provided-04.webp","./gallery/new-provided-05.webp"].map(x=>new URL(x,self.registration.scope).href);
const ASSETS = [...SHELL,...PHOTOS];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(async cache => {await cache.addAll(SHELL);for(let i=0;i<PHOTOS.length;i+=8){await cache.addAll(PHOTOS.slice(i,i+8)).catch(()=>{});}}).then(() => self.skipWaiting()));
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
    event.respondWith(fetch(request).then(response => {if(response.ok&&PHOTOS.includes(url.href)){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(url.href,copy)));}return response;}).catch(()=>caches.match(request)));
  }
});
