/* Service Worker — Giám sát Sửa chữa Chiếu sáng & Giao thông (PWA Web Push) */
self.addEventListener('install', function (event) {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', function (event) {
  let payload = {
    title: '⚡ Cảnh báo sự cố chiếu sáng',
    body: 'Có cập nhật sự cố mới trên hệ thống.',
    url: '/',
    tag: 'sccc-alert',
    urgent: false
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      if (parsed && typeof parsed === 'object') {
        payload = Object.assign(payload, parsed);
      }
    } catch (e) {
      try {
        payload.body = event.data.text() || payload.body;
      } catch (e2) {}
    }
  }

  const safeUrl = (typeof payload.url === 'string' && payload.url.startsWith('/')) ? payload.url : '/';
  const options = {
    body: String(payload.body || ''),
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: String(payload.tag || 'sccc-alert'),
    renotify: true,
    requireInteraction: Boolean(payload.urgent),
    vibrate: payload.urgent ? [250, 100, 250, 100, 350] : [150, 80, 150],
    data: { url: safeUrl }
  };

  event.waitUntil(
    self.registration.showNotification(String(payload.title || '⚡ Chiếu Sáng'), options)
  );
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  const targetUrl = (event.notification && event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url && client.url.indexOf(self.location.origin) === 0 && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
