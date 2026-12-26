// Haechi Premium Store — Firebase Cloud Messaging service worker.
// File ini WAJIB diupload sejajar index.html di root repo GitHub order,
// namanya persis: firebase-messaging-sw.js
// Config di bawah config PUBLIK web Firebase (aman tampil di web).
// Rahasianya cuma service account JSON di secret Supabase, bukan di sini.
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyDPJt9KCJ3fJE03bH3MwpS29S-zDQ52NqE",
  authDomain: "haechi-store.firebaseapp.com",
  projectId: "haechi-store",
  storageBucket: "haechi-store.firebasestorage.app",
  messagingSenderId: "17585476549",
  appId: "1:17585476549:web:f55a329a03b67a7215f1ac"
});

var messaging = firebase.messaging();
var ICON = "data:image/svg+xml," + encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>"
  + "<rect width='100' height='100' rx='24' fill='#7a1140'/>"
  + "<g fill='#ffffff'>"
  + "<ellipse cx='50' cy='33.6' rx='9' ry='13.2'/>"
  + "<ellipse cx='50' cy='66.4' rx='9' ry='13.2'/>"
  + "<ellipse cx='33.6' cy='50' rx='13.2' ry='9'/>"
  + "<ellipse cx='66.4' cy='50' rx='13.2' ry='9'/>"
  + "</g><circle cx='50' cy='50' r='13' fill='#4e9a2f'/>"
  + "<text x='50' y='56' font-family='Arial,sans-serif' font-size='17'"
  + " font-weight='900' fill='#ffffff' text-anchor='middle'>A</text></svg>");

// Pesan dari server sengaja data-only (tanpa field notification),
// jadi yang menampilkan notifikasi selalu kode ini, tidak dobel.
messaging.onBackgroundMessage(function (payload) {
  var d = (payload && payload.data) || {};
  var badge = parseInt(d.badge, 10);
  if (self.navigator && self.navigator.setAppBadge && badge > 0) {
    self.navigator.setAppBadge(badge).catch(function () {});
  }
  return self.registration.showNotification(d.title || "Haechi Admin", {
    body: d.body || "Ada order / chat baru di Haechi Premium Store.",
    icon: ICON,
    badge: ICON,
    tag: (d.type || "order") + "-" + (d.code || d.thread || "haechi"),
    renotify: true,
    vibrate: [150, 70, 150],
    data: { url: d.url || "./?admin=1", code: d.code || "", type: d.type || "order", thread: d.thread || "" }
  });
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var target = (event.notification.data && event.notification.data.url) || "./?admin=1";
  var url = new URL(target, self.registration.scope).href;
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].url.indexOf(self.registration.scope) === 0 && "focus" in list[i]) {
          if ("navigate" in list[i]) list[i].navigate(url).catch(function () {});
          return list[i].focus();
        }
      }
      return clients.openWindow(url);
    })
  );
});
