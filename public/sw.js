const CACHE_NAME = 'church-app-v7';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/css/app.css',
  '/js/device.js',
  '/js/session.js',
  '/js/auth.js',
  '/js/firebase-config.js',
  '/js/db.js',
  '/js/ui.js',
  '/js/utils.js',
  '/student/home.html',
  '/student/register.html',
  '/student/scan.html',
  '/student/history.html',
  '/student/friends.html',
  '/admin/login.html',
  '/admin/dashboard.html',
  '/admin/students.html',
  '/admin/qr-display.html',
  '/admin/attendance.html',
  '/admin/history.html',
  '/admin/settings.html'
];

// 설치: 정적 파일 캐싱
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// 활성화: 이전 캐시 삭제
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// 요청 처리: 네트워크 우선, 실패 시 캐시
self.addEventListener('fetch', (event) => {
  // Firebase/외부 API 요청은 캐시하지 않음
  if (!event.request.url.startsWith(self.location.origin)) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
