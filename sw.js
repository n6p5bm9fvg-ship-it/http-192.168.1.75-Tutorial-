// sw.js - service worker simple para cachear recursos básicos

const CACHE_NAME = 'tutorial-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/style.css',
  '/script.js'
  // añade imágenes y otros recursos que quieras cachear
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
    .then(cache => cache.addAll(urlsToCache))
    .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  // limpiar caches viejos si fuera necesario
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.map(k => {
        if(k !== CACHE_NAME) return caches.delete(k);
      })
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // estrategia: cache first, fallback a network
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request).then(resp => {
        // opcional: guardar en cache dinámico
        return resp;
      }).catch(()=> {
        // fallback si no hay red (podrías devolver una página offline)
        if(event.request.destination === 'document'){
          return caches.match('/index.html');
        }
      }))
  );
});