// Service worker AXESEN : mise en cache pour le mode faible donnée.
const CACHE = 'axesen-v10';
const CORE = ['./', './index.html', './styles.css', './app.js','./agent.html','./agent.css','./agent.js','./agent-manifest.json','./recruteur.html','./recruteur.css','./recruteur.js','./recruteur-manifest.json','./pro-192.png','./pro-512.png','./agent-192.png','./agent-512.png', './manifest.json',
  './icon-192.png', './icon-512.png', './logo.png', './logo-light.png', './bg-portrait.jpg', './bg-cone.jpg', './bg-sprint.jpg', './thumb-pitch.jpg','./pay-wave.png','./pay-om.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Cache d'abord : l'app s'ouvre sans réseau et consomme le moins de data possible.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Pages : réseau d'abord, pour que chaque appli ouvre bien sa propre page.
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(res => { const c = res.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || caches.match(e.request.url.includes('agent') ? './agent.html' : e.request.url.includes('recruteur') ? './recruteur.html' : './index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res && res.ok && (e.request.url.startsWith(self.location.origin) || e.request.url.includes('font'))) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return res;
  }).catch(() => caches.match('./index.html'))));
});
