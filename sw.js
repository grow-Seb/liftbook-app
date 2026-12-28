// Keeps a full copy of the app on the phone so it opens with no signal. Holds app files only, never your data.
// Each file carries a fingerprint: if the web host still serves an old one, the update is refused and the phone
// keeps its working version. VERSION and FILES are written by "npm run stamp".
const VERSION = 'e6dc171be63d';
const FILES = [["icons/icon-180.png","sha256-pl7uSMLFn5PoRYYArsiegUmGnfiz00vcH0CdJ7DGZTY="],["icons/icon-192.png","sha256-0AJ4pWr9F5q4y7QxiaMzoYvbDSfmerqw6xkFVlaBAdw="],["icons/icon-512.png","sha256-TC3BuTe86ybfmX7exGwZmO3gy1hK9G+3tZMjnqK0apM="],["./","sha256-0tmb79KTZpEhxMgfJ/ZNobW0HEpTySGKK4zGNWq+FGY="],["js/app.js","sha256-WoemiWExELkw6C1zqMiArsHjAA2HuOFNysyEyE+I1zw="],["js/core.js","sha256-N1PtSIWd9TomObN8tIGHf0g+OFc91xYy2FqdiwEiBH8="],["js/logic.js","sha256-UxQuxqJEXSWzOT51rtgYu2Q67yyPslmj9tRc7d+xMKo="],["js/program.js","sha256-Y+GYprVPAGrHhCoa/l38xoow2zykIYFvDE8oWaxpWDk="],["js/store.js","sha256-v/yGv2NbNHVnSe70bUm3eRacm9E/DEWquJNu+a5kCEM="],["js/timer.js","sha256-TaGujRiENseLvbMuKNv7i6jpgWYYDKiHpmmxZoyuAEY="],["js/ui.js","sha256-nrzom4wm4z5KLi99KpEbA+WbiA6SFhZjObOXWR4pRd0="],["js/views/food.js","sha256-mkS45mURj+wvwyflrd5AB5PKO+xWqVI/pHEdbZWN5GI="],["js/views/program.js","sha256-mZXWiEVhCsYf4x8lWmu9/YNntRd0PLdPV9qKUuzS7L8="],["js/views/progress.js","sha256-NdnlmYSoGuTITdooGY/W5j4OQxtOjrRZ91nvsxJzNdg="],["js/views/settings.js","sha256-AyOACwa2hZU9gG4op93mSZkTBc04PXmVMCKjNDprvxc="],["js/views/today.js","sha256-b/uqQ4NUuuz+L9pNvCdOEVJ5vG6ITQ/hNL0HPCcYYqA="],["js/views/workout.js","sha256-BIkehzYXye1pO5tx9S8H0K9twL+5SNHiHJLXX5/q/Cg="],["manifest.webmanifest","sha256-s+Si5cxcbAImtcLTISEU1ZVRQkL9tDGjg4xeDGLHDn4="],["styles.css","sha256-kfAyNnYTpeaK4wQbHbOn/OAzdT9hvcGip/CeFPLuJ5o="]];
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
