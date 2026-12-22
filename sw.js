/* Famille Milot — service worker : consultation hors ligne après une première visite.
   index.html et map_data.js : réseau d'abord (pour recevoir les mises à jour), cache en secours ;
   images et icônes : cache d'abord. */
const VERSION = "milot-v12";
const CORE = ["./", "./index.html", "./map_data.js", "./manifest.json", "./img/icon-180.png", "./img/icon-192.png", "./img/icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  const isDoc = req.mode === "navigate" || /\/(index\.html)?$/.test(url.pathname) || /map_data\.js$|manifest\.json$/.test(url.pathname);
  if (isDoc) {
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)).catch(() => {}); return res; }).catch(() => caches.match(req).then(r => r || caches.match("./index.html"))));
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)).catch(() => {}); return res; })));
  }
});
