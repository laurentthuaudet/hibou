/* Mode hors ligne : le réseau d'abord (le jeu est toujours à jour), la copie locale sinon. */
'use strict';
const CACHE = 'hibou-3';
const PATIENCE = 3000; // au-delà, la copie locale prend le relais

// Tout nouveau fichier du jeu doit figurer ici (vérifié par tests/hors-ligne.mjs).
const FILES = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'js/niveau1.js',
  'js/niveau2.js',
  'js/niveau3.js',
  'js/niveau4.js',
  'js/niveau5.js',
  'js/niveau6.js',
  'js/niveau7.js',
  'js/niveau8.js',
  'js/niveau9.js',
  'js/niveau10.js',
  'js/niveau11.js',
  'js/niveau12.js',
  'js/duel.js',
  'js/duel-son.js',
  'js/duel-vue.js',
  'js/epilogue.js',
  'js/pirates.js',
  'js/poursuite.js',
  'js/poursuite-vue.js',
  'js/moteur.js',
  'js/son.js',
  'js/dessin.js',
  'js/installation.js',
  'js/jeu.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((all) => Promise.all(all.filter((k) => k.startsWith('hibou-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;

  const online = fetch(request).then(async (response) => {
    if (response.ok) await (await caches.open(CACHE)).put(request, response.clone());
    return response;
  });
  e.waitUntil(online.catch(() => {}));

  e.respondWith((async () => {
    const late = new Promise((done) => setTimeout(done, PATIENCE));
    const fresh = await Promise.race([online.catch(() => null), late]);
    if (fresh && fresh.ok) return fresh;
    const cache = await caches.open(CACHE);
    const copy = await cache.match(request, { ignoreSearch: true }) || (request.mode === 'navigate' && await cache.match('./'));
    return copy || online;
  })());
});
