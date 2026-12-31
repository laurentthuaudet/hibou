/* Mode hors ligne : le réseau d'abord (le jeu est toujours à jour), la copie locale sinon. */
'use strict';
const CACHE = 'hibou-4';
const PATIENCE = 3000; // au-delà, la copie locale prend le relais

// Tout nouveau fichier du jeu doit figurer ici (vérifié par tests/hors-ligne.mjs).
const FILES = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'js/niveaux/niveau01.js',
  'js/niveaux/niveau02.js',
  'js/niveaux/niveau03.js',
  'js/niveaux/niveau04.js',
  'js/niveaux/niveau05.js',
  'js/niveaux/niveau06.js',
  'js/niveaux/niveau07.js',
  'js/niveaux/niveau08.js',
  'js/niveaux/niveau09.js',
  'js/niveaux/niveau10.js',
  'js/niveaux/niveau11.js',
  'js/niveaux/niveau12.js',
  'js/regles/duel.js',
  'js/son/duel-son.js',
  'js/dessin/duel-vue.js',
  'js/dessin/epilogue.js',
  'js/dessin/pirates.js',
  'js/regles/poursuite.js',
  'js/dessin/poursuite-vue.js',
  'js/regles/base.js',
  'js/regles/objets.js',
  'js/regles/ocean.js',
  'js/regles/combat.js',
  'js/regles/corbeau.js',
  'js/regles/baleine.js',
  'js/regles/bateau.js',
  'js/regles/perroquet.js',
  'js/regles/moteur.js',
  'js/son/son.js',
  'js/dessin/outils.js',
  'js/dessin/personnages.js',
  'js/dessin/ciel.js',
  'js/dessin/decor.js',
  'js/dessin/ocean.js',
  'js/dessin/dessin.js',
  'js/page/installation.js',
  'js/page/jeu.js',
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
