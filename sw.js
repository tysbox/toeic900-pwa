const CACHE_NAME = 'toeic900-pwa-v10';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './data/lessons.js',
  './data/catalog.json',
  './data/day_000_1.json',
  './data/day_000_2.json',
  './data/day_000_3.json',
  './data/day_000_4.json',
  './data/day_000_5.json',
  './data/day_000_6.json',
  './data/day_000_7.json',
  './data/day_000_8.json',
  './data/day_000_9.json',
  './data/day_000_10.json',
  './data/day_001.json',
  './data/day_002.json',
  './data/day_003.json',
  './data/day_004.json',
  './data/day_005.json',
  './data/day_006.json',
  './data/day_007.json',
  './data/day_008.json',
  './data/day_009.json',
  './data/day_010.json',
  './data/day_011.json',
  './data/day_012.json',
  './data/day_013.json',
  './data/day_014.json',
  './data/day_015.json',
  './data/day_016.json',
  './data/day_017.json',
  './data/day_018.json',
  './data/day_019.json',
  './data/day_020.json',
  './data/day_021.json',
  './data/day_022.json',
  './data/day_023.json',
  './data/day_024.json',
  './data/day_025.json',
  './data/day_026.json',
  './data/day_027.json',
  './data/day_028.json',
  './data/day_029.json',
  './data/day_030.json',
  './data/day_031.json',
  './data/day_032.json',
  './data/day_033.json',
  './data/day_034.json',
  './data/day_035.json',
  './data/day_036.json',
  './data/day_037.json',
  './data/day_038.json',
  './data/day_039.json',
  './data/day_040.json',
  './data/day_041.json',
  './data/day_042.json',
  './data/day_043.json',
  './data/day_044.json',
  './data/day_045.json',
  './data/day_046.json',
  './data/day_047.json',
  './data/day_048.json',
  './data/day_049.json',
  './data/day_050.json',
  './data/day_051.json',
  './data/day_052.json',
  './data/day_053.json',
  './data/day_054.json',
  './data/day_055.json',
  './data/day_056.json',
  './data/day_057.json',
  './data/day_058.json',
  './data/day_059.json',
  './data/day_060.json',
  './data/day_061.json',
  './data/day_062.json',
  './data/day_063.json',
  './data/day_064.json',
  './data/day_065.json',
  './data/day_066.json',
  './data/day_067.json',
  './data/day_068.json',
  './data/day_069.json',
  './data/day_070.json',
  './data/day_071.json',
  './data/day_072.json',
  './data/day_073.json',
  './data/day_074.json',
  './data/day_075.json',
  './data/day_076.json',
  './data/day_077.json',
  './data/day_078.json',
  './data/day_079.json',
  './data/day_080.json',
  './data/day_081.json',
  './data/day_082.json',
  './data/day_083.json',
  './data/day_084.json',
  './data/day_085.json',
  './data/day_086.json',
  './data/day_087.json',
  './data/day_088.json',
  './data/day_089.json',
  './data/day_090.json',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    // Cache assets one by one: cache.addAll is atomic, so a single failed
    // asset (e.g. a 404 during deploy) would leave the cache empty and the
    // installed PWA unable to start offline.
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        CORE_ASSETS.map((url) =>
          cache.add(url).catch(() => {})
        )
      )
    )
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
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;

  // Network-first for HTML and /data/*.json so new lessons pushed to Cloudflare Pages appear immediately.
  // lessons.js is the preset bundle: cache-first so it works fully offline after install.
  if (url.pathname.endsWith('/data/lessons.js')) {
    event.respondWith(
      caches.match(event.request).then((cached) =>
        cached || fetch(event.request).then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return res;
        })
      )
    );
    return;
  }
  if (url.pathname.endsWith('.html') || url.pathname.includes('/data/') || url.pathname === '/') {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(event.request);
          if (cached) return cached;
          // Navigation fallback: serve the cached app shell so the installed
          // PWA still starts offline instead of showing a blank screen.
          if (event.request.mode === 'navigate') {
            const shell = await caches.match('./index.html');
            if (shell) return shell;
          }
          return Response.error();
        })
    );
    return;
  }

  // Cache-first for static assets
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
