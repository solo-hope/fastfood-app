// sw.js - Service Worker for FastFood Express
const CACHE_NAME = 'fastfood-v1.0.1';

// URLs to cache (EXCLUDING verify.html)
const urlsToCache = [
  '/',
  '/index.html',
  '/checkout.html',
  '/success.html',
  '/failed.html',
  '/canceled.html',
  '/css/styles.css',
  '/js/data.js',
  '/js/state.js',
  '/js/auth.js',
  '/js/payment.js',
  '/js/ui.js',
  '/js/main.js',
  '/manifest.json'
];

// URLs that should NOT be handled by service worker
const IGNORE_URLS = [
  '/verify.html',
  '/backend/',
  'sandbox.zarinpal.com',
  'api.zarinpal.com'
];

// Install event
self.addEventListener('install', (event) => {
  console.log('Service Worker installed');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Cache opened');
        return cache.addAll(urlsToCache);
      })
  );
});

// Activate event
self.addEventListener('activate', (event) => {
  console.log('Service Worker activated');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('Deleting old cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );
});

// Fetch event - UPDATED: Allow verify.html to load normally
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // DO NOT cache verify.html - let it load fresh every time
  if (url.pathname === '/verify.html') {
    return fetch(event.request);
  }
  
  // For ZarinPal URLs, don't use cache
  if (url.href.includes('zarinpal.com')) {
    return fetch(event.request);
  }
  
  // For all other pages, use cache-first strategy
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});

// Clean up any pending messages
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CLEANUP') {
    console.log('Service Worker cleanup requested');
    // Clean up any pending promises
  }
});