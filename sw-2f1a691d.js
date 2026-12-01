// كشري حمادة - service worker
// v4: إصلاح تحديث الأيقونة — المانيفست بقى شبكة-أول زي الصفحة، ورقم الكاش اترفع عشان النسخة القديمة تتمسح.
// باقي الملفات زي ما هي: كاش-أول. لو غيّرت أي حاجة في الملفات، زوّد رقم النسخة تحت.
const CACHE = 'koshary-hamada-v4';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// جرّب الشبكة الأول وخزّن النتيجة، ولو مفيش نت ارجع للكاش
function networkFirst(r, fallback) {
  return fetch(r).then(res => {
    if (res.ok) {
      const cp = res.clone();
      caches.open(CACHE).then(c => c.put(r, cp));
    }
    return res;
  }).catch(() => caches.match(r).then(hit => hit || fallback));
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return; // واتساب وأي روابط خارجية تفتح عادي من الشبكة

  // الصفحة والمانيفست: شبكة-أول عشان أي تحديث يظهر
  if (r.mode === 'navigate') {
    e.respondWith(networkFirst(r, caches.match('./index.html')));
    return;
  }
  if (u.pathname.endsWith('manifest.webmanifest')) {
    e.respondWith(networkFirst(r, caches.match(r)));
    return;
  }

  // باقي الملفات: كاش-أول زي ما كانت
  e.respondWith(
    caches.match(r).then(hit => hit || fetch(r).then(res => {
      if (res.ok) {
        const cp = res.clone();
        caches.open(CACHE).then(c => c.put(r, cp));
      }
      return res;
    }))
  );
});
