// SMART service worker: pass-through + web push. No caching, so pages are never stale.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) { e.respondWith(fetch(e.request)); });
self.addEventListener('push', function (e) {
  e.waitUntil((async function () {
    var t = 'SMART', m = 'في نشاط جديد', a = false;
    try {
      var c = await caches.open('smart-push'), r = await c.match('/nk');
      if (r) {
        var o = await r.json(), ctl = new AbortController();
        setTimeout(function () { ctl.abort(); }, 5000);
        var f = await fetch(o.api, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ fn: 'pushLatest', a: [o.nk] }), signal: ctl.signal });
        var j = await f.json();
        if (j && j.v && j.v.ok) { t = j.v.t; m = j.v.m; a = !!j.v.a; }
      }
    } catch (x) {}
    await self.registration.showNotification(t, { body: m, icon: '6-icon-512.png', badge: '5-icon-192.png', data: { a: a } });
  })());
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var ap = e.notification.data && e.notification.data.a, u = self.registration.scope + (ap ? '#appr' : '#feed');
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (l) {
    for (var i = 0; i < l.length; i++) {
      if ('focus' in l[i]) { l[i].focus(); if (ap && l[i].navigate) return l[i].navigate(u); return; }
    }
    return clients.openWindow(u);
  }));
});
