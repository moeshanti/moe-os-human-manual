const CACHE_NAME = "moe-os-v2.9.3";

const PRECACHE_URLS = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/apple-touch-icon.png",
  "/favicon.ico",
  "/icons/favicon-32.png",
  "/icons/apple-touch-icon.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/assets/audio/bg-arabic-tabla.mp3",
  "/assets/audio/bg-funky-upbeat.mp3",
  "/assets/audio/laugh-male.mp3",
  "/assets/audio/laugh-female.mp3",
  "/assets/avatars/moe-happy.png",
  "/assets/avatars/moe-laugh.png",
  "/assets/avatars/moe-overthink.png",
  "/assets/avatars/moe-needs-drink.png",
  "/assets/avatars/moe-annoyed.png",
  "/assets/avatars/moe-rage.png",
  "/assets/avatars/hala-smile.png",
  "/assets/avatars/hala-laugh.png",
  "/assets/avatars/hala-smirk.png",
  "/assets/avatars/hala-oops.png",
  "/assets/avatars/hala-sweet.png",
  "/assets/avatars/hala-wink.png",
  "/assets/avatars/guest-f-blonde.png",
  "/assets/avatars/guest-f-brunette.png",
  "/assets/avatars/kato-brunette.png",
  "/assets/avatars/batrouz-curly.png",
  "/assets/stickers/baby-gif-1.gif",
  "/assets/stickers/baby-gif-2.gif",
  "/assets/stickers/baby-gif-3.gif",
  "/assets/stickers/baby-gif-4.gif",
  "/assets/stickers/baby-gif-5.gif",
  "/assets/stickers/baby-gif-6.gif",
  "/assets/avatars/guest-m-blonde.png",
  "/assets/avatars/guest-m-brunette.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate" || url.pathname === "/manifest.webmanifest") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, clone));
          return res;
        })
        .catch(() => caches.match("/index.html"))
    );
    return;
  }

  if (
    url.pathname.startsWith("/assets/voices/") ||
    url.pathname.startsWith("/assets/voices-ar/")
  ) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(request, clone));
          }
          return res;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, clone));
        }
        return res;
      });
    })
  );
});
