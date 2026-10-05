# Worker de recordatorios push — desplegado y verificado en vivo

Este Worker corre en Cloudflare cada 5 minutos, mira en Firestore qué tareas/eventos tocan ahora y envía el aviso directamente por el protocolo Web Push estándar (RFC 8291/8292) — **no usa Firebase Cloud Messaging ni Cloud Functions**, así que no hace falta tocar nada de pago ni generar nada en la consola de Firebase.

No toca el plan de Firebase: sigue en Spark (gratis), sin tarjeta en ningún sitio. El Worker vive en el plan gratuito de Cloudflare (Account: `Impablo13@gmail.com's Account`).

**Estado: desplegado.** `agenda-premium-reminders`, cron `*/5 * * * *`, sin URL pública (no hace falta, solo usa el cron).

## Verificación — no solo "está desplegado", se comprobó que funciona

1. **Reglas de Firestore**: tras desplegarlas, firmé como la cuenta del Worker y comprobé con peticiones reales: puede leer `tasks`, **no** puede leer el documento del perfil del usuario (403), **no** puede cambiar el título de una tarea (403), **sí** puede cambiar `reminderPushed` (200). Exactamente el acceso mínimo que necesita, ni uno más.
2. **Criptografía**: `src/__crypto_test.ts` cifra con el código real y descifra con un algoritmo inverso independiente — coincide byte a byte. `src/__vapid_test.ts` firma un JWT ES256 y lo verifica contra la clave pública. Ambos pasan.
3. **Ejecución real en producción**: creé una tarea de prueba con el recordatorio puesto a "ahora" y una suscripción push de prueba, esperé al siguiente tick del cron y leí los logs en vivo (`wrangler tail`). Resultado real: `Reminder sweep: checked 5 items, sent 1 pushes.` — confirma que el login como la cuenta del Worker, la lectura de Firestore bajo las reglas nuevas, la detección del recordatorio, el cifrado y el envío HTTP al servicio de push funcionan de principio a fin sin errores.

Lo único que **no** se ha podido observar en este entorno es la notificación llegando a la pantalla de un dispositivo real — el navegador de pruebas corre en modo incógnito, donde Chrome desactiva la Push API a propósito. La próxima vez que entres desde un navegador normal y actives "Notificaciones push" en Ajustes, deberías poder verlo tú mismo.

## Qué cubre (y qué no) — v1

- ✅ Tareas **no repetidas** con fecha + "Avisarme a las" configurado.
- ✅ Eventos **no repetidos** que no sean de "todo el día", en el momento en que empiezan.
- ❌ Tareas y eventos repetidos — estos solo avisan mientras la app está abierta.

## Cómo está montado

- **Clave VAPID propia** (`src/lib/pushConfig.ts` en el proyecto principal), generada con `web-push generate-vapid-keys` — no viene de la consola de Firebase.
- **El Worker se autentica como un usuario de Firebase Auth dedicado** (`worker-service@agenda-premium-pablo.internal`), no con una clave de cuenta de servicio de Google Cloud. Las reglas de Firestore (`../firestore.rules`, función `isReminderWorker()`) le dan acceso limitado: solo lectura de `pushSubscriptions`/`tasks`/`events`, y solo puede cambiar el campo `reminderPushed`.
- **Desplegado con un token de API de Cloudflare** (plantilla "Edit Cloudflare Workers", con `workers_dev = false` porque no necesita URL pública) en vez de `wrangler login` interactivo.

## Operación

```bash
cd worker
npx wrangler tail          # logs en vivo
npx wrangler deploy        # redesplegar tras un cambio
npx tsx src/__crypto_test.ts   # revalidar el cifrado si se toca webpush.ts
npx tsx src/__vapid_test.ts
```

Para añadir una cuenta real de usuario a la lista que vigila el Worker, añade su uid a `USER_IDS` en `wrangler.toml` (separado por comas) y vuelve a desplegar.
