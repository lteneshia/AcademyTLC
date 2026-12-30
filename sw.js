const CACHE_NAME = 'academy-tlc-v7';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './journal-layout.css',
  './stationery-cards.css',
  './manifest.json',
  './icon-192.png',
  './splash.png',
  './bible-tabs.js',
  './stickers.js',
  './journal-tabs.js',
  './daily-planner.js',
  './daily-spread.js',
  './app.js',
  './reading-plans.js',
  './community-fellowship.js',
  './bible-tipins.js',
  './journal-polish.js',
  './monthly-focus.js',
  './study-bookshelf.js',
  './sabbath-rest.js',
  './important-dates.js',
  './journal-stationery.js',
  './calendar-smart.js',
  './vision-board.js',
  './line-icons.js',
  './stylus-pen.js',
  './vision-verse-picker.js',
  './vision-editor.js',
  './notes-pad.js',
  './voice-tools.js',
  './bible-bookshelf.js',
  './assets/shelf-empty-ot.png',
  './assets/shelf-empty-nt.png',
  './global-search.js',
  './assets/tipins/tipin-icons.png',
  './assets/tipins/card-taped-tall.png',
  './assets/tipins/card-ribbon-bookmark.png',
  './assets/tipins/card-envelope-open.png',
  './assets/tipins/card-sticky-botanical.png',
  './assets/tipins/card-sticky-cream.png',
  './assets/tipins/card-taped-note.png',
  './full-backup.js',
  './data/bsb.json',
  './data/kjv.json',
  './data/plan.json',
  './data/strongs-hebrew.json',
  './data/strongs-greek.json'
];


  // Root & Main Assets
  './splash.png',
  './icon-192.png',
  './assets/icon.png',
  './assets/splash.png',
  './assets/corner-floral.png',
  './assets/desk-bg.png',
  './assets/floral-divider.png',
  './assets/floral-tl.png',
  './assets/header-wreath.png',
  './assets/journal-sheet.png',
  './assets/page-corner-tl.png',
  './assets/page-frame-gold.png',
  './assets/page-frame-soft.png',
  './assets/parchment-blank.jpg',
  './assets/parchment-lined.jpg',
  './assets/votd-botanical.png',

  // Bible Tabs
  './assets/bible-tabs/nt-tabs.png',
  './assets/bible-tabs/ot-tabs.png',

  // Stickers: Daily Life
  './assets/stickers/daily-life/life-1.jpg',
  './assets/stickers/daily-life/life-2.jpg',
  './assets/stickers/daily-life/life-3.jpg',
  './assets/stickers/daily-life/life-4.jpg',
  './assets/stickers/daily-life/life-5.jpg',
  './assets/stickers/daily-life/life-6.jpg',
  './assets/stickers/daily-life/life-7.jpg',
  './assets/stickers/daily-life/life-8.jpg',
  './assets/stickers/daily-life/life-9.jpg',
  './assets/stickers/daily-life/life-10.jpg',
  './assets/stickers/daily-life/life-11.jpg',
  './assets/stickers/daily-life/life-12.jpg',
  './assets/stickers/daily-life/life-13.jpg',
  './assets/stickers/daily-life/life-14.jpg',
  './assets/stickers/daily-life/life-15.jpg',
  './assets/stickers/daily-life/life-16.jpg',

  // Stickers: Faith & Fellowship
  './assets/stickers/faith-and-fellowship/people-1.jpg',
  './assets/stickers/faith-and-fellowship/people-2.jpg',
  './assets/stickers/faith-and-fellowship/people-3.jpg',
  './assets/stickers/faith-and-fellowship/people-4.jpg',
  './assets/stickers/faith-and-fellowship/people-5.jpg',
  './assets/stickers/faith-and-fellowship/people-6.jpg',
  './assets/stickers/faith-and-fellowship/people-7.jpg',
  './assets/stickers/faith-and-fellowship/people-8.jpg',
  './assets/stickers/faith-and-fellowship/people-9.jpg',
  './assets/stickers/faith-and-fellowship/people-10.jpg',
  './assets/stickers/faith-and-fellowship/people-11.jpg',
  './assets/stickers/faith-and-fellowship/people-12.jpg',
  './assets/stickers/faith-and-fellowship/people-13.jpg',

  // Stickers: Florals & Gold
  './assets/stickers/florals-and-gold/gold-1.jpg',
  './assets/stickers/florals-and-gold/gold-2.jpg',
  './assets/stickers/florals-and-gold/gold-3.jpg',
  './assets/stickers/florals-and-gold/gold-4.jpg',
  './assets/stickers/florals-and-gold/gold-5.jpg',

  // Stickers: Holidays
  './assets/stickers/holidays/holiday-1.jpg',
  './assets/stickers/holidays/holiday-2.jpg',
  './assets/stickers/holidays/holiday-3.jpg',

  // Stickers: Scripture
  './assets/stickers/scripture/scripture-1.jpg',
  './assets/stickers/scripture/scripture-2.jpg',
  './assets/stickers/scripture/scripture-3.jpg',
  './assets/stickers/scripture/scripture-4.jpg',
  './assets/stickers/scripture/scripture-5.jpg',
  './assets/stickers/scripture/scripture-6.jpg',
  './assets/stickers/scripture/scripture-7.jpg',
  './assets/stickers/scripture/scripture-8.jpg',
  './assets/stickers/scripture/scripture-9.jpg',

  // Stickers: Tabs & Dates
  './assets/stickers/tabs-and-dates/tab-1.jpg',
  './assets/stickers/tabs-and-dates/tab-2.jpg',
  './assets/stickers/tabs-and-dates/tab-3.jpg',
  './assets/stickers/tabs-and-dates/tab-4.jpg',
  './assets/stickers/tabs-and-dates/tab-5.jpg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(ASSETS.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;

  // Cache-first for all images so they appear instantaneously with zero pixel-by-pixel paint
  if (/\.(png|jpg|jpeg|webp|svg|gif)$/i.test(url.pathname)) {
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
    return;
  }

  // Network-first with cache fallback for HTML, JS, CSS, and JSON
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
