import { getMessaging, getToken, isSupported, onMessage } from "firebase/messaging"
import { doc, setDoc, deleteDoc } from "firebase/firestore"
import { app, db } from "./firebase"
import { VAPID_PUBLIC_KEY } from "./pushConfig"
import { fireNotification } from "./notifications"

export function pushConfigured(): boolean {
  return VAPID_PUBLIC_KEY.length > 0
}

export async function pushSupported(): Promise<boolean> {
  if (!pushConfigured()) return false
  try {
    return await isSupported()
  } catch {
    return false
  }
}

/**
 * Registers this device for push (asks for a Firebase-managed service
 * worker registration + FCM token) and stores the token under the user's
 * own Firestore doc, where a Cloudflare Worker (running on a free cron)
 * reads it to know where to deliver reminders. Returns null if push isn't
 * available here (e.g. unsupported browser, or VAPID key not configured).
 */
export async function registerDeviceForPush(uid: string): Promise<string | null> {
  if (!(await pushSupported())) return null

  const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js")
  const messaging = getMessaging(app)
  const token = await getToken(messaging, {
    vapidKey: VAPID_PUBLIC_KEY,
    serviceWorkerRegistration: registration,
  })
  if (!token) return null

  await setDoc(doc(db, "users", uid, "deviceTokens", token), {
    token,
    platform: "web",
    createdAt: Date.now(),
  })

  // Foreground messages (tab focused) don't auto-show a system notification —
  // show one ourselves so behavior matches the background case.
  onMessage(messaging, (payload) => {
    const title = payload.notification?.title ?? "Agenda Premium"
    const body = payload.notification?.body ?? ""
    fireNotification(title, body)
  })

  return token
}

export async function unregisterDeviceForPush(uid: string, token: string): Promise<void> {
  await deleteDoc(doc(db, "users", uid, "deviceTokens", token))
}
