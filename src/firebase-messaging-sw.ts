/// <reference lib="webworker" />
import { precacheAndRoute } from "workbox-precaching"
import { initializeApp } from "firebase/app"
import { getMessaging, onBackgroundMessage } from "firebase/messaging/sw"

declare let self: ServiceWorkerGlobalScope

// Offline asset caching (this file replaces vite-plugin-pwa's generated
// sw.js so that Firebase Messaging and Workbox precaching can share the
// one service worker a browser allows per scope).
precacheAndRoute(self.__WB_MANIFEST)

// Same public web config as src/lib/firebase.ts — safe in client/SW code.
initializeApp({
  apiKey: "AIzaSyDd-stNShSUlTmcVoOQYSp3WtbWRicQoIU",
  authDomain: "agenda-premium-pablo.firebaseapp.com",
  projectId: "agenda-premium-pablo",
  storageBucket: "agenda-premium-pablo.firebasestorage.app",
  messagingSenderId: "1021353392269",
  appId: "1:1021353392269:web:74fffb4288c648546a8ac4",
})

const messaging = getMessaging()

// Fires when a push arrives while no tab has focus — this is the whole
// point of the feature (reminders with the app fully closed).
onBackgroundMessage(messaging, (payload) => {
  const title = payload.notification?.title ?? "Agenda Premium"
  const body = payload.notification?.body ?? ""
  self.registration.showNotification(title, {
    body,
    icon: "/pwa-192x192.png",
    badge: "/pwa-64x64.png",
    tag: payload.data?.tag ?? title,
  })
})
