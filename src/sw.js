import { precacheAndRoute } from "workbox-precaching";

// Precache application assets
precacheAndRoute(self.__WB_MANIFEST);

// Activate the new Service Worker immediately
self.addEventListener("install", () => {
  self.skipWaiting();
});

// Take control of open pages
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Listen for incoming Push Notifications
self.addEventListener("push", (event) => {
  if (!event.data) return;

  let data = {};

  try {
    data = event.data.json();
  } catch {
    data = {
      title: "طلب جديد من سديم",
      body: event.data.text(),
    };
  }

  const title = data.title || "طلب جديد من سديم";

  const options = {
    body: data.body || "لديك طلب جديد في المتجر",

    // Main notification icon
    icon: "/pwa-192.png",

    // Dedicated monochrome notification badge
    badge: "/notification-badge.png",

    dir: "rtl",
    lang: "ar",

    tag: data.tag || "sadiem-new-order",
    renotify: true,

    data: {
      url: data.url || "/admin/orders",
    },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// Handle notification clicks
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = new URL(
    event.notification.data?.url || "/admin/orders",
    self.location.origin,
  ).href;

  event.waitUntil(
    self.clients
      .matchAll({
        type: "window",
        includeUncontrolled: true,
      })
      .then(async (clients) => {
        for (const client of clients) {
          if (client.url.startsWith(self.location.origin)) {
            await client.navigate(targetUrl);
            return client.focus();
          }
        }

        return self.clients.openWindow(targetUrl);
      }),
  );
});
