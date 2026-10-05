// Tiny Firestore REST client — just enough to list/patch documents.
// Full Firestore SDKs assume Node or a browser; Workers have neither.

type FirestoreValue =
  | { stringValue: string }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { nullValue: null }
  | { arrayValue: { values?: FirestoreValue[] } }
  | { mapValue: { fields?: Record<string, FirestoreValue> } }

export interface FirestoreDoc {
  /** e.g. "users/abc123/tasks/xyz" */
  path: string
  id: string
  fields: Record<string, unknown>
}

function decodeValue(value: FirestoreValue): unknown {
  if ("stringValue" in value) return value.stringValue
  if ("booleanValue" in value) return value.booleanValue
  if ("integerValue" in value) return Number(value.integerValue)
  if ("doubleValue" in value) return value.doubleValue
  if ("nullValue" in value) return null
  if ("arrayValue" in value) return (value.arrayValue.values ?? []).map(decodeValue)
  if ("mapValue" in value) return decodeFields(value.mapValue.fields ?? {})
  return null
}

function decodeFields(fields: Record<string, FirestoreValue>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(fields)) out[k] = decodeValue(v)
  return out
}

function encodeValue(value: boolean | string[]): FirestoreValue {
  if (Array.isArray(value)) {
    return { arrayValue: { values: value.map((v) => ({ stringValue: v })) } }
  }
  return { booleanValue: value }
}

export class Firestore {
  constructor(
    private projectId: string,
    private accessToken: string,
  ) {}

  private base() {
    return `https://firestore.googleapis.com/v1/projects/${this.projectId}/databases/(default)/documents`
  }

  /** Lists every document in a collection (handles pagination). */
  async listCollection(path: string): Promise<FirestoreDoc[]> {
    const docs: FirestoreDoc[] = []
    let pageToken: string | undefined
    do {
      const url = new URL(`${this.base()}/${path}`)
      url.searchParams.set("pageSize", "300")
      if (pageToken) url.searchParams.set("pageToken", pageToken)
      const res = await fetch(url, { headers: { Authorization: `Bearer ${this.accessToken}` } })
      if (res.status === 404) return docs // empty subcollection
      if (!res.ok) throw new Error(`Firestore list ${path} failed: ${res.status} ${await res.text()}`)
      const data = (await res.json()) as { documents?: { name: string; fields?: Record<string, FirestoreValue> }[]; nextPageToken?: string }
      for (const d of data.documents ?? []) {
        const id = d.name.split("/").pop() as string
        docs.push({ path: `${path}/${id}`, id, fields: decodeFields(d.fields ?? {}) })
      }
      pageToken = data.nextPageToken
    } while (pageToken)
    return docs
  }

  /** Patches only the given fields on a document (no full overwrite). */
  async patchFields(path: string, fields: Record<string, boolean | string[]>): Promise<void> {
    const url = new URL(`${this.base()}/${path}`)
    for (const key of Object.keys(fields)) url.searchParams.append("updateMask.fieldPaths", key)
    const body = {
      fields: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, encodeValue(v)])),
    }
    const res = await fetch(url, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${this.accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    if (!res.ok) throw new Error(`Firestore patch ${path} failed: ${res.status} ${await res.text()}`)
  }
}
