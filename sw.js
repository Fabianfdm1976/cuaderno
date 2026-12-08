// Cuaderno de Álgebra — service worker: red primero (cada actualización en GitHub llega sola); sin internet abre la copia guardada.
const CACHE = 'cuaderno-v1';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.searchParams.has('hora')) return;
  const net = (req.mode === 'navigate' ? fetch(req.url, {cache: 'no-cache', credentials: 'same-origin'}) : fetch(req, {cache: 'no-cache'})).catch(() => fetch(req)).then(res => { if (res && res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return res; });
  net.catch(() => {});
  const slow = new Promise((_, no) => setTimeout(() => no(new Error('lento')), 5000));
  e.respondWith(Promise.race([net, slow]).catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match('./index.html')).then(r => r || net)));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({type: 'window'}).then(l => l.length ? l[0].focus() : self.clients.openWindow('./'))); });
