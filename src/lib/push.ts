import { doc, setDoc, deleteDoc } from "firebase/firestore"
import { db } from "./firebase"
import { VAPID_PUBLIC_KEY } from "./pushConfig"

export function pushConfigured(): boolean {
  return VAPID_PUBLIC_KEY.length > 0
}

export function pushSupported(): boolean {
  return (
    pushConfigured() &&
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window
  )
}

function urlBase64ToUint8Array(base64url: string): Uint8Array {
  const padding = "=".repeat((4 - (base64url.length % 4)) % 4)
  const base64 = (base64url + padding).replace(/-/g, "+").replace(/_/g, "/")
  const raw = atob(base64)
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)))
}

function bufferToBase64url(buf: ArrayBuffer | null): string {
  if (!buf) return ""
  const bytes = new Uint8Array(buf)
  let str = ""
  for (const b of bytes) str += String.fromCharCode(b)
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

/**
 * Subscribes this browser to standards-based Web Push (no Firebase
 * Messaging SDK involved — just the W3C Push API + our own VAPID key) and
 * stores the subscription under the user's own Firestore doc, where the
 * Cloudflare Worker (free cron) finds it to deliver reminders.
 */
export async function registerDeviceForPush(uid: string): Promise<string | null> {
  if (!pushSupported()) return null

  const registration = await navigator.serviceWorker.register("/app-sw.js")
  await navigator.serviceWorker.ready

  let subscription = await registration.pushManager.getSubscription()
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) as BufferSource,
    })
  }

  const p256dh = bufferToBase64url(subscription.getKey("p256dh"))
  const auth = bufferToBase64url(subscription.getKey("auth"))
  const id = btoa(subscription.endpoint).replace(/[^a-zA-Z0-9]/g, "").slice(-40)

  await setDoc(doc(db, "users", uid, "pushSubscriptions", id), {
    endpoint: subscription.endpoint,
    p256dh,
    auth,
    createdAt: Date.now(),
  })

  return id
}

export async function unregisterDeviceForPush(uid: string, subscriptionId: string): Promise<void> {
  const registration = await navigator.serviceWorker.getRegistration("/app-sw.js")
  const subscription = await registration?.pushManager.getSubscription()
  await subscription?.unsubscribe()
  await deleteDoc(doc(db, "users", uid, "pushSubscriptions", subscriptionId))
}
