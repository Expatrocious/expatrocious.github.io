// keeps 2001 on the phone, so it opens without the internet
const V = '2001-2', SHELL = ['./', 'index.html', 'style.css', 'app.js', 'sound.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png', 'hill.jpg', 'fonts/tahoma.woff2', 'fonts/tahomabd.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('2001-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return; e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)) } return r }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./')))) });
