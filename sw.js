/* sw.js — Offline-First Service Worker for Academy T.L.C. Devotional Journal */
const CACHE_NAME = 'academy-tlc-v17';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './styles.css',
  './journal-layout.css',
  './stationery-cards.css',
  './bible-tabs.js',
  './stickers.js',
  './journal-tabs.js',
  './daily-planner.js',
  './daily-spread.js',
  './app.js',
  './journal-polish.js',
  './journal-stationery.js',
  './calendar-smart.js',
  './vision-board.js',
  './vision-verse-picker.js',
  './monthly-focus.js',
  './study-bookshelf.js',
  './sabbath-rest.js',
  './important-dates.js',
  './stylus-pen.js',
  './line-icons.js',
  './bsb.json',
  './kjv.json',
  './assets/votd-botanical.png',
  './assets/page-corner-tl.png',
  './vision-editor.js',
  './handwriting-ocr.js',
  './assets/desk-bg.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
        }
        return res;
      });
    })
  );
});
