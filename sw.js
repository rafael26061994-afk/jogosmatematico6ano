/* Service worker v14: funciona offline depois da 1ª visita.
   HTML e scripts: rede primeiro (sempre a versão mais nova quando há internet),
   com a cópia salva como reserva quando não há conexão. */
const CACHE_NAME = 'pipa-6ano-v15';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/style.css',
  './assets/ui.js',
  './assets/pipa-learning.css',
  './assets/pipa-learning.js',
  './assets/pipa-learning-content.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './jogos/lets-go.html',
  './jogos/decifrando-codigos.html',
  './jogos/gamao.html',
  './jogos/equilibrio.html',
  './jogos/formas-e-cores.html',
  './jogos/quatro-elementos.html',
  './jogos/mancala.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // VLibras e outros sites: direto da rede
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./index.html')))
  );
});
