/* ==========================================================================
   ZAN X CORNER — service worker
   Shell precache + offline fallback. Bump VERSION when the shell changes.
   ========================================================================== */
var VERSION = 'zanx-corner-v47';
var SHELL = VERSION + '-shell';
var RUNTIME = VERSION + '-runtime';

var PRECACHE = [
  './',
  'index.html', 'works.html', 'nom.html', 'sofra.html', 'atfal.html',
  'anterie.html', 'rkna.html', 'kitchens.html', 'cladding.html', 'doors.html',
  'piece-dressing.html', 'piece-wardrobe.html', 'piece-single-bed.html', 'piece-chest.html',
  'design.html', 'visit.html', '404.html', 'offline.html',
  'tips.html', 'tips-measure.html', 'tips-fabric.html', 'tips-wood.html', 'tips-sizes.html',
  'manifest.json',
  'assets/fonts/fonts.css',
  'assets/css/main.css', 'assets/css/materials.css', 'assets/css/configurator.css',
  'assets/js/main.js', 'assets/js/configurator.js',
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
          return cached || caches.match('offline.html', { ignoreSearch: true }).then(function (offline) {
            return offline || caches.match('index.html');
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
