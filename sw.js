/* ==========================================================================
   ZAN X CORNER — service worker
   Shell precache + offline fallback. Bump VERSION when the shell changes.
   ========================================================================== */
var VERSION = 'zanx-corner-v95';
var SHELL = VERSION + '-shell';
var RUNTIME = VERSION + '-runtime';

var PRECACHE = [
  './',
  'en/',
  'en/works',
  'en/nom',
  'en/sofra',
  'en/atfal',
  'en/kitchens',
  'en/anterie',
  'en/rkna',
  'en/cladding',
  'en/doors',
  'en/piece-dressing',
  'en/piece-wardrobe',
  'en/piece-single-bed',
  'en/piece-chest',
  'en/design',
  'en/visit',
  'en/tips',
  'en/tips-fabric',
  'en/tips-measure',
  'en/tips-sizes',
  'en/tips-wood',
  'en/404',
  'en/offline',
  'works', 'nom', 'sofra', 'atfal',
  'anterie', 'rkna', 'kitchens', 'cladding', 'doors',
  'piece-dressing', 'piece-wardrobe', 'piece-single-bed', 'piece-chest',
  'design', 'visit', '404', 'offline',
  'tips', 'tips-measure', 'tips-fabric', 'tips-wood', 'tips-sizes',
  'manifest.json',
  'assets/fonts/fonts.css',
  'assets/css/main.css', 'assets/css/materials.css', 'assets/css/configurator.css',
  'assets/css/lang.css', 'assets/css/en.css',
  'assets/js/main.js', 'assets/js/configurator.js', 'assets/js/main.en.js', 'assets/js/configurator.en.js', 'assets/js/pieces-rail.js',
  'assets/img/favicon.svg', 'assets/img/brand-logo.png', 'assets/img/brand-logo-96.webp', 'assets/img/icon-192.png', 'assets/img/icon-512.png',
  'assets/img/apple-touch-icon.png', 'assets/img/instapay-logo.png', 'assets/img/instapay-logo-160.webp'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL).then(function (cache) {
      return Promise.all(PRECACHE.map(function (url) {
        return cache.add(new Request(url, { cache: 'reload' })).catch(function () { return null; });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== SHELL && key !== RUNTIME) { return caches.delete(key); }
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') { return; }

  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) { return; }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(function (response) {
        if (response && response.ok) {
          var copy = response.clone();
          caches.open(SHELL).then(function (cache) { cache.put(request, copy); });
        }
        return response;
      }).catch(function () {
        return caches.match(request, { ignoreSearch: true }).then(function (cached) {
          if (cached) { return cached; }
          // an unvisited page under /en/ falls back to the English offline page,
          // everything else to the Arabic one
          var isEnglish = url.pathname === '/en' || url.pathname.indexOf('/en/') === 0;
          var preferred = isEnglish ? 'en/offline' : 'offline';
          var other = isEnglish ? 'offline' : 'en/offline';
          return caches.match(preferred, { ignoreSearch: true }).then(function (page) {
            return page || caches.match(other, { ignoreSearch: true }).then(function (fallback) {
              return fallback || caches.match('./');
            });
          });
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(request).then(function (response) {
        if (response && response.ok) {
          var copy = response.clone();
          caches.open(RUNTIME).then(function (cache) { cache.put(request, copy); });
        }
        return response;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
