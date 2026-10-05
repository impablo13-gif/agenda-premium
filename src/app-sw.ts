/// <reference lib="webworker" />
import { precacheAndRoute } from "workbox-precaching"

declare let self: ServiceWorkerGlobalScope

// Offline asset caching for the PWA.
precacheAndRoute(self.__WB_MANIFEST)

// Standards-based Web Push (RFC 8030/8291) — the browser already decrypted
// event.data for us using the subscription keys from pushManager.subscribe().
// No Firebase Messaging SDK involved; the Cloudflare Worker that sends this
// push talks the raw Web Push protocol directly.
self.addEventListener("push", (event) => {
  let payload: { title?: string; body?: string; tag?: string } = {}
  try {
    payload = event.data?.json() ?? {}
  } catch {
    payload = { body: event.data?.text() }
  }
  const title = payload.title ?? "Agenda Premium"
  event.waitUntil(
    self.registration.showNotification(title, {
      body: payload.body ?? "",
      icon: "/pwa-192x192.png",
      badge: "/pwa-64x64.png",
      tag: payload.tag ?? title,
    }),
  )
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  event.waitUntil(self.clients.openWindow("/hoy"))
})
