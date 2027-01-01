// Formula 1 PWA: network-first shell and lazy, bounded photo cache.
const PREFIX = 'apex-shell:' + new URL(self.registration.scope).pathname + ':';
const CACHE = PREFIX + 'aa1099cecdfaa926';
const PHOTO_CACHE = CACHE + ':photos';
const ROOT = new URL('./index.html', self.registration.scope).href;
const SHELL = ['./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'].map(x=>new URL(x,self.registration.scope).href);
const PHOTOS = new Set(["./gallery/car-01.webp","./gallery/car-02.webp","./gallery/car-03.webp","./gallery/car-04.webp","./gallery/car-05.webp","./gallery/car-06.webp","./gallery/car-07.webp","./gallery/car-08.webp","./gallery/car-09.webp","./gallery/car-10.webp","./gallery/jan-00.webp","./gallery/jan-01.webp","./gallery/jan-02.webp","./gallery/jan-03.webp","./gallery/jan-04.webp","./gallery/jan-06.webp","./gallery/jan-07.webp","./gallery/jan-08.webp","./gallery/jan-09.webp","./gallery/jan-10.webp","./gallery/jan-11.webp","./gallery/jan-12.webp","./gallery/jan-13.webp","./gallery/jan-14.webp","./gallery/jan-17.webp","./gallery/jan-20.webp","./gallery/jan-21.webp","./gallery/jan-24.webp","./gallery/jan-style-01.webp","./gallery/jan-style-02.webp","./gallery/jan-style-03.webp","./gallery/jan-style-04.webp","./gallery/new-car-01.webp","./gallery/new-car-02.webp","./gallery/new-car-03.webp","./gallery/new-car-04.webp","./gallery/new-car-05.webp","./gallery/new-car-06.webp","./gallery/new-car-07.webp","./gallery/new-car-08.webp","./gallery/new-car-09.webp","./gallery/new-moment-10.webp","./gallery/new-moment-11.webp","./gallery/new-moment-12.webp","./gallery/new-moment-13.webp","./gallery/new-moment-14.webp","./gallery/new-moment-15.webp","./gallery/new-moment-16.webp","./gallery/new-moment-17.webp","./gallery/new-moment-18.webp","./gallery/new-provided-01.webp","./gallery/new-provided-02.webp","./gallery/new-provided-03.webp","./gallery/new-provided-04.webp","./gallery/new-provided-05.webp","./gallery/p-car-01.webp","./gallery/p-car-02.webp","./gallery/p-car-03.webp","./gallery/p-car-04.webp","./gallery/p-car-05.webp","./gallery/p-car-06.webp","./gallery/p-car-07.webp","./gallery/p-car-08.webp","./gallery/p-car-09.webp","./gallery/p-car-10.webp","./gallery/p-jan-00.webp","./gallery/p-jan-01.webp","./gallery/p-jan-02.webp","./gallery/p-jan-03.webp","./gallery/p-jan-04.webp","./gallery/p-jan-06.webp","./gallery/p-jan-07.webp","./gallery/p-jan-08.webp","./gallery/p-jan-09.webp","./gallery/p-jan-10.webp","./gallery/p-jan-11.webp","./gallery/p-jan-12.webp","./gallery/p-jan-13.webp","./gallery/p-jan-14.webp","./gallery/p-jan-17.webp","./gallery/p-jan-20.webp","./gallery/p-jan-21.webp","./gallery/p-jan-24.webp","./gallery/p-jan-style-01.webp","./gallery/p-jan-style-02.webp","./gallery/p-jan-style-03.webp","./gallery/p-jan-style-04.webp","./gallery/p-new-car-01.webp","./gallery/p-new-car-02.webp","./gallery/p-new-car-03.webp","./gallery/p-new-car-04.webp","./gallery/p-new-car-05.webp","./gallery/p-new-car-06.webp","./gallery/p-new-car-07.webp","./gallery/p-new-car-08.webp","./gallery/p-new-car-09.webp","./gallery/p-new-moment-10.webp","./gallery/p-new-moment-11.webp","./gallery/p-new-moment-12.webp","./gallery/p-new-moment-13.webp","./gallery/p-new-moment-14.webp","./gallery/p-new-moment-15.webp","./gallery/p-new-moment-16.webp","./gallery/p-new-moment-17.webp","./gallery/p-new-moment-18.webp","./gallery/p-new-provided-01.webp","./gallery/p-new-provided-02.webp","./gallery/p-new-provided-03.webp","./gallery/p-new-provided-04.webp","./gallery/p-new-provided-05.webp","./gallery/p-rb-01.webp","./gallery/p-rb-02.webp","./gallery/p-rb-03.webp","./gallery/p-rb-04.webp","./gallery/p-rb-05.webp","./gallery/p-rb-06.webp","./gallery/p-rb-07.webp","./gallery/p-rb-08.webp","./gallery/p-rb-09.webp","./gallery/p-rb-10.webp","./gallery/p-rb-11.webp","./gallery/p-rb-12.webp","./gallery/p-rb-13.webp","./gallery/p-rb-14.webp","./gallery/p-rb-15.webp","./gallery/p-rb-16.webp","./gallery/p-rb-17.webp","./gallery/p-rb-18.webp","./gallery/p-rb-19.webp","./gallery/p-rb-20.webp","./gallery/p-rb-21.webp","./gallery/p-rb-22.webp","./gallery/p-rb-23.webp","./gallery/p-rb-24.webp","./gallery/p-rb-25.webp","./gallery/p-rb-26.webp","./gallery/p-rb-27.webp","./gallery/p-rb-28.webp","./gallery/p-rb-29.webp","./gallery/p-rb-30.webp","./gallery/p-rb-31.webp","./gallery/p-rb-32.webp","./gallery/rb-01.jpg","./gallery/rb-02.jpg","./gallery/rb-03.jpg","./gallery/rb-04.jpg","./gallery/rb-05.webp","./gallery/rb-06.jpg","./gallery/rb-07.jpg","./gallery/rb-08.jpg","./gallery/rb-09.webp","./gallery/rb-10.jpg","./gallery/rb-11.jpg","./gallery/rb-12.jpg","./gallery/rb-13.webp","./gallery/rb-14.jpg","./gallery/rb-15.webp","./gallery/rb-16.jpg","./gallery/rb-17.webp","./gallery/rb-18.jpg","./gallery/rb-19.webp","./gallery/rb-20.jpg","./gallery/rb-21.webp","./gallery/rb-22.jpg","./gallery/rb-23.webp","./gallery/rb-24.webp","./gallery/rb-25.webp","./gallery/rb-26.webp","./gallery/rb-27.webp","./gallery/rb-28.webp","./gallery/rb-29.webp","./gallery/rb-30.webp","./gallery/rb-31.webp","./gallery/rb-32.webp"].map(x=>new URL(x,self.registration.scope).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE&&k!==PHOTO_CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
async function savePhoto(cache,request,response){
  try{await cache.put(request,response);const keys=await cache.keys();for(const key of keys.slice(0,Math.max(0,keys.length-20)))await cache.delete(key);}catch{}
}
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    if (url.pathname !== new URL(self.registration.scope).pathname && url.pathname !== new URL(ROOT).pathname) return;
    event.respondWith(fetch(request).then(response => {
      if (response.ok) {const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(ROOT,copy)));}
      return response;
    }).catch(()=>caches.match(ROOT)));
  } else if (PHOTOS.has(url.href)) {
    event.respondWith(caches.open(PHOTO_CACHE).then(async cache=>{
      const cached=await cache.match(request);if(cached)return cached;
      const response=await fetch(request);if(response.ok&&response.type!=='opaque'){const c=response.clone();event.waitUntil(savePhoto(cache,request,c));}return response;
    }));
  } else if (SHELL.includes(url.href)) {
    event.respondWith(fetch(request).catch(()=>caches.match(request)));
  }
  // ./data/f1-2027.json explicitly remains under the page's network and last-good-snapshot logic.
});
