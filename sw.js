// كشري حمادة - service worker
// كاش للشلّة الأساسية بس (HTML + manifest + الأيقونات). الصور جوا الـ HTML نفسه.
// لما تغيّر أي حاجة في الملفات دي، زوّد رقم النسخة تحت عشان الكاش يتحدث.
const CACHE = 'koshary-hamada-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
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

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return; // واتساب وأي روابط خارجية تفتح عادي من الشبكة

  // صفحات التنقل: جرّب الشبكة الأول عشان أي تحديث يظهر، ولو مفيش نت ارجع للنسخة المتخزنة
  if (r.mode === 'navigate') {
    e.respondWith(
      fetch(r).then(res => {
        const cp = res.clone();
        caches.open(CACHE).then(c => c.put('./index.html', cp));
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // باقي الملفات (أيقونات، manifest): الكاش الأول، ولو مش موجود هات من الشبكة وخزّنه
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
