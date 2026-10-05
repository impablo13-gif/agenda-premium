// The worker authenticates as an ordinary Firebase Auth user — a dedicated,
// non-human account that exists only so Firestore security rules can grant
// it narrow, field-restricted access (see firestore.rules / isReminderWorker()).
// This avoids needing a GCP service-account key, which can only be created
// from the Firebase/Cloud console or gcloud — neither available here.
export interface FirebaseAuthEnv {
  FIREBASE_API_KEY: string
  FIREBASE_PROJECT_ID: string
  WORKER_FIREBASE_EMAIL: string
  WORKER_FIREBASE_PASSWORD: string
}

export async function getFirestoreIdToken(env: FirebaseAuthEnv): Promise<string> {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${env.FIREBASE_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: env.WORKER_FIREBASE_EMAIL,
        password: env.WORKER_FIREBASE_PASSWORD,
        returnSecureToken: true,
      }),
    },
  )
  if (!res.ok) throw new Error(`Worker sign-in failed: ${res.status} ${await res.text()}`)
  const data = (await res.json()) as { idToken: string }
  return data.idToken
}
