const V = 'aurora-2', A = ['./', 'index.html', 'estilo.css', 'app.js', 'img/leque-calma.webp', 'img/leque-treme.webp', 'img/reboco.webp', 'img/brasil.webp', 'img/brasil-luz.webp', 'img/icone.png', 'fontes/metamorphous-latin-400-normal.woff2', 'fontes/alegreya-sans-latin-400-normal.woff2', 'fontes/alegreya-sans-latin-700-normal.woff2', 'dados/hoje.json', 'dados/medida.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(A)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('aurora-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// rede primeiro; sem internet, a última cópia guardada
self.addEventListener('fetch', e => { const o = new URL(e.request.url).origin; if (e.request.method !== 'GET' || (o !== location.origin && o !== 'https://raw.githubusercontent.com')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(k => k.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error()))); });
