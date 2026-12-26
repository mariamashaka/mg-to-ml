// Офлайн: сначала сеть, без сети берём сохранённую копию
const CACHE = 'medgym-v1';
const FILES = ['./', 'index.html', 'css/style.css', 'js/core.js', 'js/field.js', 'js/area.js', 'js/lesson.js', 'js/review.js',
  'pages/area.html', 'pages/lesson.html', 'pages/review.html', 'data/areas.json', 'data/ui.json', 'data/icons.json',
  'data/lessons/peds-glucose.json', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
