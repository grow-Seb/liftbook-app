// Keeps a full copy of the app on the phone so it opens with no signal. Holds app files only, never your data.
// Each file carries a fingerprint: if the web host still serves an old one, the update is refused and the phone
// keeps its working version. VERSION and FILES are written by "npm run stamp".
const VERSION = '8a7c2367c38d';
const FILES = [["fonts/OFL.txt","sha256-uguXKclCi6eaBFmrjsV1eRtRUJ2+whPjg9AxbTf+wpk="],["fonts/sora.woff2","sha256-alDIY12+Z6lX04Ilvhr+5R1Go2bg6esvz053SZvGw+8="],["icons/icon-180.png","sha256-pl7uSMLFn5PoRYYArsiegUmGnfiz00vcH0CdJ7DGZTY="],["icons/icon-192.png","sha256-0AJ4pWr9F5q4y7QxiaMzoYvbDSfmerqw6xkFVlaBAdw="],["icons/icon-512.png","sha256-TC3BuTe86ybfmX7exGwZmO3gy1hK9G+3tZMjnqK0apM="],["./","sha256-0tmb79KTZpEhxMgfJ/ZNobW0HEpTySGKK4zGNWq+FGY="],["js/app.js","sha256-3SIy+8OoGFkH2MSBNnd4wipKSV+AWjavA0q0fCffgRQ="],["js/catalog.js","sha256-fs4/jetmdZyG7hDQzNKCWIcv+tCLOi1k6OJKXvK0kSI="],["js/core.js","sha256-fFw6wtcgCX23HV1yFhTQFUFrllasLMil9N8Q879gWLQ="],["js/logic.js","sha256-IUpQTldd/YAQr/f2IMZkcwjhZcm3+GtXeX8be+dcCs8="],["js/program.js","sha256-kFuy/5rTyGsthuZmd3WirfcZnvsx/a9SLbMx5dTi9m4="],["js/programs/bro.js","sha256-dUlk3PpsAOUy4n+GLu0vmeQSDo1lhSyeanPNBoZM7oo="],["js/programs/elevate.js","sha256-8cN7GFk627dxyvAni8IinCsihMOm+pE3MdquLkA++KM="],["js/programs/format.js","sha256-Xmxw0VKnM5qOYEPU6SDaImWRWSr4HQ8xWoLXUjpvcfY="],["js/programs/jacklete.js","sha256-w0cJCG6Cd6nYN8t5KuJH/CZZc4iFyzx1AFYxzaw0yCw="],["js/programs/open.js","sha256-zukcuV1r6Y2hXX5y+Wc0pfrn7g/Ta0SbSAfeJYVSoiY="],["js/programs/powerbuilding.js","sha256-DejLt6SMmOYMSl5Vw914tQIyphflrIdLE+sEXb3lg4Y="],["js/programs/ppl.js","sha256-FMkYxjgILg2TTIQwVJysq9bh7D10LqLHDyLWK/U4CUw="],["js/programs/shift.js","sha256-vqj0lYBD2LpwIOv/ck4Wj+4DuF78VBfni6JP2EVtY2M="],["js/store.js","sha256-zh2M33t0hcCpFo5+rGwwOyPDvRgllhmzASKEz20moCA="],["js/timer.js","sha256-TaGujRiENseLvbMuKNv7i6jpgWYYDKiHpmmxZoyuAEY="],["js/ui.js","sha256-Xh41DrZ1mIeVAvFjWBuepdNbMwjDIJENS0pYLgacAN0="],["js/views/food.js","sha256-ztgV9CHu2ATteKTFBOwfjKSBsA3QX4E5iTYMlGBgrRo="],["js/views/logs.js","sha256-xg8Vxlf/M2ixvYKw2apE64OiawfofcJBHNVRu6exBhI="],["js/views/program.js","sha256-DNrlktyBfSYZjU+kdBI6mvw4T1vhnbB4FeMWrWmfkVo="],["js/views/programs.js","sha256-RaY+8mXWEGAyaXnZHJlzwPbIgC/0SfxMkpwEEvifBWs="],["js/views/progress.js","sha256-y81DzuW+F1Snxd1k8H7zdqAQKrseJI8vKziV4xT9nTE="],["js/views/settings.js","sha256-ZO/L1nBe+vRZV6v24JnIn5Z29ncwF/EbQcjPOcpDg4w="],["js/views/today.js","sha256-u9NsVOXalR6LokLHjelK3q00sIq2kFAZeWhOjd6vCeo="],["js/views/workout.js","sha256-NAr+OfKbPYrZvpR6OeJBCJv1S8LaIsUkDD5xiHJDxPI="],["manifest.webmanifest","sha256-s+Si5cxcbAImtcLTISEU1ZVRQkL9tDGjg4xeDGLHDn4="],["styles.css","sha256-SOj6BinVHPoYu4jRlb2Vxjw0kjWiloK7vkAnUdtniA8="]];
const CACHE = `liftbook-${VERSION}`;

self.addEventListener('install', (ev) => {
  ev.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map(([f, integrity]) => new Request(f, { cache: 'reload', integrity })))));
});
self.addEventListener('activate', (ev) => {
  ev.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('liftbook-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', (ev) => { if (ev.data === 'update') self.skipWaiting(); });
self.addEventListener('fetch', (ev) => {
  const url = new URL(ev.request.url);
  if (ev.request.method !== 'GET' || url.origin !== location.origin) return;
  const wanted = ev.request.mode === 'navigate' ? './' : ev.request;
  ev.respondWith(caches.open(CACHE).then((c) => c.match(wanted, { ignoreSearch: true })).then((hit) => hit ?? fetch(ev.request)));
});
