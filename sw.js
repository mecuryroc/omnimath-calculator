const CACHE_NAME = 'omnimath-v6';
const ASSETS = [
    './',
    './index.html',
    './style.css',
    './main.js',
    './icon.png',
    './icon-192.png',
    './icon-512.png',
    './icon-maskable.png',
    './modules/calculator.js',
    './modules/algebra.js',
    './modules/geometry.js',
    './modules/calculus.js',
    './modules/statistics.js',
    './modules/matrix.js',
    './modules/converter.js',
    './modules/finance.js',
    './modules/graphing.js',
    './modules/bug-report.js',
    './modules/voice.js',
    './modules/ai-explainer.js',
    './modules/config.js',
    'https://cdnjs.cloudflare.com/ajax/libs/mathjs/11.8.0/math.js',
    'https://cdn.jsdelivr.net/npm/nerdamer@1.1.13/nerdamer.core.js',
    'https://cdn.jsdelivr.net/npm/nerdamer@1.1.13/Algebra.js',
    'https://cdn.jsdelivr.net/npm/nerdamer@1.1.13/Calculus.js',
    'https://cdn.jsdelivr.net/npm/nerdamer@1.1.13/Solve.js',
    'https://cdn.plot.ly/plotly-2.24.1.min.js'
];

self.addEventListener('install', (e) => {
    console.log('[Service Worker] Installing...');
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('[Service Worker] Caching assets');
            return cache.addAll(ASSETS);
        })
    );
});

self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

self.addEventListener('activate', (e) => {
    console.log('[Service Worker] Activating...');
    e.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cache) => {
                    if (cache !== CACHE_NAME) {
                        console.log('[Service Worker] Deleting old cache:', cache);
                        return caches.delete(cache);
                    }
                })
            );
        })
    );
    return self.clients.claim();
});

self.addEventListener('fetch', (e) => {
    e.respondWith(
        caches.match(e.request).then((response) => {
            if (response) {
                return response;
            }
            return fetch(e.request).then((response) => {
                // Don't cache non-successful responses
                if (!response || response.status !== 200 || response.type === 'error') {
                    return response;
                }
                // Clone the response
                const responseToCache = response.clone();
                caches.open(CACHE_NAME).then((cache) => {
                    cache.put(e.request, responseToCache);
                });
                return response;
            }).catch(() => {
                // Return offline fallback if available
                return caches.match('./index.html');
            });
        })
    );
});
