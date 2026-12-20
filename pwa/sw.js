/* BustaChiara — service worker: l'app funziona anche offline.
   Le impronte in fondo ai nomi le scrive `node build.mjs`: cambiano da sole
   quando cambia il contenuto, non vanno modificate a mano. */
const CACHE = 'bustachiara-v19-b193f115';
const OCR_CACHE = 'bustachiara-ocr-894299ab';
const ASSETS = [
  './',
  './ai-worker.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];
/* Lettore di foto e scansioni: arriva in sottofondo, dopo che l'app è già pronta. */
const OCR_ASSETS = [
  './ocr/tesseract.min.js',
  './ocr/tesseract-worker.min.js',
  './ocr/tesseract-core-simd-lstm.wasm.js',
  './ocr/ita.traineddata.gz',
];

self.addEventListener('install', (e) => {
  // "no-cache" chiede conferma al server: mai un aggiornamento con dentro la pagina vecchia.
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(ASSETS.map((url) => new Request(url, { cache: 'no-cache' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('bustachiara-') && k !== CACHE && k !== OCR_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => {
  if (e.data !== 'scarica-ocr') return;
  e.waitUntil(caches.open(OCR_CACHE).then(async (c) => {
    for (const url of OCR_ASSETS) if (!(await c.match(url))) await c.add(url);
  }).catch(() => { /* senza rete si riprova alla prossima apertura */ }));
});

/* Cache-first: l'app funziona anche in aereo. La rete si usa solo
   per scaricare eventuali aggiornamenti quando disponibile. */
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  const richiesta = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(
    caches.match(richiesta, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(e.request).then((resp) => {
        if (resp.ok) {
          const copia = resp.clone();
          caches.open(/\/(?:ocr|ai)\//.test(url.pathname) ? OCR_CACHE : CACHE).then((c) => c.put(richiesta, copia));
        }
        return resp;
      });
    })
  );
});
