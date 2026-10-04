# Worker de recordatorios push (gratis, sin tarjeta)

Este Worker corre en Cloudflare cada 5 minutos, mira en Firestore qué tareas/eventos tocan ahora y envía el push a través de Firebase Cloud Messaging (FCM). FCM en sí es gratis en cualquier plan; lo único que faltaba era "quién decide cuándo" — eso es este Worker, y Cloudflare lo ejecuta gratis.

No toca nada del plan de Firebase: sigues en Spark (gratis), sin tarjeta en el proyecto de Google Cloud.

## Qué cubre (y qué no) — v1

- ✅ Tareas **no repetidas** con fecha + "Avisarme a las" configurado.
- ✅ Eventos **no repetidos** que no sean de "todo el día", en el momento en que empiezan.
- ❌ Tareas y eventos repetidos — estos solo avisan mientras la app está abierta (ver limitación en el README principal).

## Puesta en marcha (solo la primera vez)

Necesitas hacer 4 pasos tú — son los únicos que requieren tu cuenta personal, por eso no los hice yo:

### 1. Clave pública VAPID (no es secreta)

Firebase Console → tu proyecto `agenda-premium-pablo` → ⚙️ Project settings → pestaña **Cloud Messaging** → sección "Web Push certificates" → **Generate key pair**.

Copia el "Key pair" que aparece y pégalo en [`src/lib/pushConfig.ts`](../src/lib/pushConfig.ts):

```ts
export const VAPID_PUBLIC_KEY = "pega-aquí-la-clave"
```

### 2. Clave de la cuenta de servicio (esta SÍ es secreta — no la pegues en el chat ni la subas al repo)

Firebase Console → ⚙️ Project settings → pestaña **Service accounts** → **Generate new private key** → se descarga un `.json`.

### 3. Cuenta gratuita de Cloudflare + login

```bash
cd worker
npx wrangler login
```

Esto abre el navegador para que inicies sesión (o te crees la cuenta gratuita si no tienes). No pide tarjeta.

### 4. Subir el secreto y desplegar

```bash
npx wrangler secret put FCM_SERVICE_ACCOUNT_KEY
```

Cuando lo pida, **pega el contenido completo** del `.json` descargado en el paso 2 y pulsa Enter. Luego:

```bash
npx wrangler deploy
```

Con eso el Worker ya queda programado cada 5 minutos. Para confirmar que corre:

```bash
npx wrangler tail
```
(te muestra los logs en vivo; espera a que pase un múltiplo de 5 minutos, o dispara una ejecución manual desde el dashboard de Cloudflare → Workers → `agenda-premium-reminders` → pestaña *Triggers* → *Trigger Cron*).

## Cómo probarlo de verdad

1. Haz el paso 1 (clave VAPID) y recompila/despliega la web (`npm run build` en la raíz + redeploy a Firebase Hosting).
2. En la web, Ajustes → "Notificaciones push" → Activar (te pedirá permiso del navegador).
3. Crea una tarea con fecha de hoy y "Avisarme a las" dentro de los próximos 5-10 minutos.
4. Cierra la pestaña/navegador del todo.
5. Espera al siguiente ciclo de 5 minutos — debería llegarte la notificación del sistema.
