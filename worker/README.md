# Worker de recordatorios push — desplegado y verificado en vivo

Este Worker corre en Cloudflare cada 5 minutos, mira en Firestore qué tareas/eventos tocan ahora y envía el aviso directamente por el protocolo Web Push estándar (RFC 8291/8292) — **no usa Firebase Cloud Messaging ni Cloud Functions**, así que no hace falta tocar nada de pago ni generar nada en la consola de Firebase.

No toca el plan de Firebase: sigue en Spark (gratis), sin tarjeta en ningún sitio. El Worker vive en el plan gratuito de Cloudflare (Account: `Impablo13@gmail.com's Account`).

**Estado: desplegado.** `agenda-premium-reminders`, cron `*/5 * * * *`, sin URL pública (no hace falta, solo usa el cron).

## Verificación — no solo "está desplegado", se comprobó que funciona

1. **Reglas de Firestore**: tras desplegarlas, firmé como la cuenta del Worker y comprobé con peticiones reales: puede leer `tasks`, **no** puede leer el documento del perfil del usuario (403), **no** puede cambiar el título de una tarea (403), **sí** puede cambiar `reminderPushed` (200). Exactamente el acceso mínimo que necesita, ni uno más.
2. **Criptografía**: `src/__crypto_test.ts` cifra con el código real y descifra con un algoritmo inverso independiente — coincide byte a byte. `src/__vapid_test.ts` firma un JWT ES256 y lo verifica contra la clave pública. Ambos pasan.
3. **Ejecución real en producción — tareas/eventos sueltos**: tarea de prueba con el recordatorio puesto a "ahora" + suscripción de prueba, esperé al tick del cron, leí los logs en vivo. Resultado: `Reminder sweep: checked 5 items, sent 1 pushes.`
4. **Ejecución real en producción — recurrentes**: en una tarea repetida (lun/mié/vie) con "Avisarme a las" puesto, forcé la primera entrada de su `upcomingReminders` (la lista que precalcula el navegador — ver más abajo) a "ahora" y dejé las otras dos futuras intactas. Tras el tick: `sent 1 pushes`, y al leer el documento de Firestore, la entrada disparada había desaparecido y las dos futuras seguían ahí, en orden. Nota para quien repita esto: si recargas la app entre medias, el propio cálculo del navegador vuelve a escribir la ventana completa (es su comportamiento correcto, pero pisa un valor de prueba insertado a mano) — hazlo sin tocar el navegador mientras esperas el tick.

Lo único que **no** se ha podido observar en este entorno es la notificación llegando a la pantalla de un dispositivo real — el navegador de pruebas corre en modo incógnito, donde Chrome desactiva la Push API a propósito. La próxima vez que entres desde un navegador normal y actives "Notificaciones push" en Ajustes, deberías poder verlo tú mismo.

## Qué cubre (y qué no) — v2

- ✅ Tareas y eventos **no repetidos** con fecha/hora u "Avisarme a las" configurado.
- ✅ Tareas y eventos **repetidos**, vía `upcomingReminders`: el navegador (que conoce tu zona horaria; el Worker corre en UTC y no la adivina) precalcula los próximos 30 días de ocurrencias cada vez que abres la app y las guarda ahí. El Worker solo consume esa lista — nunca interpreta la regla de recurrencia él mismo. Si no abres la app en más de 30 días, los avisos de algo recurrente se quedan en silencio hasta que la vuelvas a abrir (se recalcula entonces). El cambio de horario (CEST↔CET) se maneja bien porque cada fecha se calcula de forma independiente, no desplazando una ya calculada.
- ❌ Eventos de "todo el día" — nunca generan push, solo aparecen en la app (igual que antes).

## Cómo está montado

- **Clave VAPID propia** (`src/lib/pushConfig.ts` en el proyecto principal), generada con `web-push generate-vapid-keys` — no viene de la consola de Firebase.
- **El Worker se autentica como un usuario de Firebase Auth dedicado** (`worker-service@agenda-premium-pablo.internal`), no con una clave de cuenta de servicio de Google Cloud. Las reglas de Firestore (`../firestore.rules`, función `isReminderWorker()`) le dan acceso limitado: solo lectura de `pushSubscriptions`/`tasks`/`events`, y solo puede cambiar `reminderPushed` o `upcomingReminders` — nunca el contenido.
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
