/**
 * Real limitation (Section 5.4 of the brief): a free, backend-less PWA
 * cannot reliably push notifications while fully closed — that needs a
 * paid Cloud Functions plan sending FCM pushes. What we *can* guarantee
 * honestly: in-app reminders that fire via the Web Notifications API
 * while this tab is open or in the background (not after the browser is
 * fully quit). This is surfaced to the user in Settings, not hidden.
 */
export function notificationsSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window
}

export function notificationPermission(): NotificationPermission | "unsupported" {
  if (!notificationsSupported()) return "unsupported"
  return Notification.permission
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!notificationsSupported()) return "denied"
  return Notification.requestPermission()
}

export function fireNotification(title: string, body: string) {
  if (!notificationsSupported() || Notification.permission !== "granted") return
  try {
    new Notification(title, { body, icon: "/pwa-192x192.png", tag: title })
  } catch {
    // Some browsers (notably iOS Safari in standalone mode) restrict the
    // Notification constructor; fail silently rather than crash the app.
  }
}
