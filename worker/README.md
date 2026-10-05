# Worker de recordatorios push (gratis, sin tarjeta, sin consola de Firebase)

Este Worker corre en Cloudflare cada 5 minutos, mira en Firestore qué tareas/eventos tocan ahora y envía el aviso directamente por el protocolo Web Push estándar (RFC 8291/8292) — **no usa Firebase Cloud Messaging ni Cloud Functions**, así que no hace falta tocar nada de pago ni generar nada en la consola de Firebase.

No toca el plan de Firebase: sigue en Spark (gratis), sin tarjeta en ningún sitio.

## Por qué está montado así

- **Clave VAPID propia, no de la consola de Firebase**: Firebase deja "importar" un par de claves VAPID propio además de generarlo en su consola — así que generé el mío (`web-push generate-vapid-keys`) y lo uso directamente con la Push API nativa del navegador. Cero pasos de consola.
- **El Worker se autentica como un usuario de Firebase Auth dedicado** (`worker-service@agenda-premium-pablo.internal`), no con una clave de cuenta de servicio de Google Cloud — esa clave solo se puede generar desde la consola o con `gcloud`, que no estaban disponibles. Las reglas de Firestore le dan a esa cuenta acceso limitado: solo puede leer `pushSubscriptions`/`tasks`/`events` y solo puede cambiar el campo `reminderPushed`, nunca el contenido.
- **Verificado matemáticamente, no solo "parece que funciona"**: `worker/src/__crypto_test.ts` cifra con el código real del Worker y descifra con el algoritmo inverso implementado de forma independiente — si no coincide byte a byte, falla. `worker/src/__vapid_test.ts` firma y verifica la firma ES256 con el mismo mecanismo que usa `webpush.ts`. Los dos pasan. Lo que **no** pude verificar aquí es la entrega real a un navegador (el entorno de pruebas corre en modo incógnito, donde Chrome desactiva la Push API a propósito — no hay forma de evitarlo).

## Qué cubre (y qué no) — v1

- ✅ Tareas **no repetidas** con fecha + "Avisarme a las" configurado.
- ✅ Eventos **no repetidos** que no sean de "todo el día", en el momento en que empiezan.
- ❌ Tareas y eventos repetidos — estos solo avisan mientras la app está abierta.

## Lo único que falta — y por qué de verdad lo necesito de ti

Dos cosas, ninguna es "trabajo", son clics de una sola vez:

### 1. Permiso para desplegar un cambio de reglas de Firestore

El propio sistema donde corro bloqueó que desplegara yo solo el cambio en `firestore.rules` que le da a la cuenta del Worker ese acceso limitado — modificar reglas de seguridad requiere tu confirmación explícita, no solo la mía. El archivo ya está escrito y es el que ves en este repo; solo necesito que me digas que sí para desplegarlo.

### 2. Una cuenta gratuita de Cloudflare (no puedo crearla yo — necesita verificar un email)

```bash
cd worker
npx wrangler login
```
Esto abre tu navegador para iniciar sesión o crear la cuenta gratuita (sin tarjeta). Dímelo cuando lo hayas hecho y me encargo yo de poner los secretos (`wrangler secret put`) y desplegar (`wrangler deploy`) — no necesitas pegar ni escribir nada más, solo ese login.

Si prefieres no tocar nada en absoluto, dime y lo dejamos preparado tal cual está (compila, pasa los tests de criptografía, listo para desplegar en cuanto haya cuenta) sin que avance más.

## Los tests de criptografía

```bash
cd worker
npx tsx src/__crypto_test.ts   # cifra con el código real, descifra de forma independiente, compara byte a byte
npx tsx src/__vapid_test.ts    # firma ES256 y la verifica con la clave pública
```
