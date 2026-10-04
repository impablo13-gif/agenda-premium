import { getGoogleAccessToken, type ServiceAccount } from "./google-auth"
import { Firestore } from "./firestore"

export interface Env {
  /** Full JSON of a Firebase service account key. Set via `wrangler secret put`. */
  FCM_SERVICE_ACCOUNT_KEY: string
}

const APP_URL = "https://agenda-premium-pablo.web.app/hoy"
// If the worker was down (or this is old/imported data), don't resurrect
// reminders from the distant past — just mark them pushed and move on.
const STALE_AFTER_MS = 60 * 60 * 1000

interface TaskDoc {
  title?: string
  done?: boolean
  recurrence?: unknown
  reminderAt?: string | null
  reminderPushed?: boolean
}

interface EventDoc {
  title?: string
  allDay?: boolean
  start?: string
  recurrence?: unknown
  reminderPushed?: boolean
}

async function sendPush(accessToken: string, projectId: string, token: string, title: string, body: string, tag: string) {
  const res = await fetch(`https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`, {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      message: {
        token,
        notification: { title, body },
        data: { tag },
        webpush: { fcm_options: { link: APP_URL } },
      },
    }),
  })
  if (!res.ok) {
    // A token Firestore knows about but FCM has invalidated (e.g. the user
    // uninstalled/cleared data) shows up as 404/400 here — log and move on,
    // one dead token shouldn't abort the whole run.
    console.error(`FCM send failed for token ${token.slice(0, 12)}…: ${res.status} ${await res.text()}`)
  }
}

async function run(env: Env): Promise<{ checked: number; sent: number }> {
  const sa = JSON.parse(env.FCM_SERVICE_ACCOUNT_KEY) as ServiceAccount
  const accessToken = await getGoogleAccessToken(sa)
  const fs = new Firestore(sa.project_id, accessToken)

  const now = Date.now()
  const isDue = (iso: string | null | undefined) => {
    if (!iso) return false
    const t = new Date(iso).getTime()
    return t <= now && t > now - STALE_AFTER_MS
  }
  const isStale = (iso: string | null | undefined) => {
    if (!iso) return false
    return new Date(iso).getTime() <= now - STALE_AFTER_MS
  }

  const users = await fs.listCollection("users")
  let checked = 0
  let sent = 0

  for (const user of users) {
    const uid = user.id
    const tokenDocs = await fs.listCollection(`users/${uid}/deviceTokens`)
    const tokens = tokenDocs.map((d) => d.fields.token as string).filter(Boolean)
    if (tokens.length === 0) continue

    const tasks = await fs.listCollection(`users/${uid}/tasks`)
    for (const doc of tasks) {
      const t = doc.fields as TaskDoc
      checked++
      if (t.recurrence || t.done || t.reminderPushed) continue
      if (isStale(t.reminderAt)) {
        await fs.patchBooleans(doc.path, { reminderPushed: true })
        continue
      }
      if (!isDue(t.reminderAt)) continue

      for (const token of tokens) {
        await sendPush(accessToken, sa.project_id, token, t.title ?? "Tarea pendiente", "Toca para verla en tu agenda.", doc.id)
        sent++
      }
      await fs.patchBooleans(doc.path, { reminderPushed: true })
    }

    const events = await fs.listCollection(`users/${uid}/events`)
    for (const doc of events) {
      const e = doc.fields as EventDoc
      checked++
      if (e.recurrence || e.allDay || e.reminderPushed) continue
      if (isStale(e.start)) {
        await fs.patchBooleans(doc.path, { reminderPushed: true })
        continue
      }
      if (!isDue(e.start)) continue

      for (const token of tokens) {
        await sendPush(accessToken, sa.project_id, token, e.title ?? "Evento", "Empieza ahora.", doc.id)
        sent++
      }
      await fs.patchBooleans(doc.path, { reminderPushed: true })
    }
  }

  return { checked, sent }
}

export default {
  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(
      run(env)
        .then(({ checked, sent }) => console.log(`Reminder sweep: checked ${checked} items, sent ${sent} pushes.`))
        .catch((err) => console.error("Reminder sweep failed:", err)),
    )
  },
} satisfies ExportedHandler<Env>
