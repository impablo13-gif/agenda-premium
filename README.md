# Agenda Premium

Agenda digital personal: calendario (día/semana/mes), tareas con prioridades y recurrencia, ritual de revisión semanal, todo sincronizado entre dispositivos con cuenta real. PWA instalable, sin coste (capa gratuita de Firebase).

**App en producción:** https://agenda-premium-pablo.web.app

Ver también [`RESEARCH.md`](./RESEARCH.md) para la investigación de mercado que fundamenta las decisiones de producto.

## Stack técnico y por qué

| Decisión | Alternativas evaluadas | Por qué esta |
|---|---|---|
| **PWA (Vite + React + TS)** en vez de apps nativas | React Native, Flutter, apps nativas separadas | Un único código para móvil y escritorio, instalable, sin fricción de App Store/Play Store, coste de mantenimiento mucho menor. Cumple el requisito de "evaluar varias alternativas" de la sección 6 del brief. |
| **Firebase** (Auth + Firestore + Hosting) | Supabase | Pediste explícitamente una opción gratuita sin que tuvieras que crear tú las claves — el MCP de Firebase me permitió crear el proyecto, la app y las credenciales de forma autónoma. Firestore además ofrece sincronización en tiempo real y caché offline persistente **de fábrica**, que es exactamente el requisito de "sincronización automática" + "funcionamiento con errores de conexión". |
| **Firestore con `persistentLocalCache`** | localStorage, IndexedDB manual | Los datos nunca viven *solo* en el dispositivo (requisito explícito del brief): cada lectura/escritura pasa por Firestore, que cachea localmente para que la app funcione offline y se reconcilie sola al recuperar conexión. |
| **Tailwind v4 + tokens CSS propios** | Librería de componentes (MUI, Chakra...) | Control total de la identidad visual pedida (minimalista, cálida, no genérica) sin arrastrar el lenguaje visual de un design system ajeno. |
| **Recurrencia calculada en cliente** (no se "explota" en Firestore) | Generar un documento por cada ocurrencia futura | Evita escrituras ilimitadas y mantiene editable la regla de recurrencia desde un único documento. Limitación conocida: no soporta editar una sola ocurrencia de una serie (ver más abajo). |
| **Cloudflare Worker (cron) + Web Push estándar** para push real | Firebase Cloud Functions + FCM | Functions programadas exigen el plan de pago Blaze (tarjeta, aunque el coste real sea $0) y la clave VAPID/cuenta de servicio normalmente se generan desde la consola. Implementar Web Push (RFC 8291/8292) directamente con Web Crypto evita ambas dependencias — ver `worker/README.md`. |

## Estructura del proyecto

```
src/
  types.ts              Modelo de datos (Task, CalendarEvent, Recurrence...)
  lib/                   firebase.ts, auth.tsx, date.ts, recurrence.ts, agenda.ts, notifications.ts
  hooks/                 useTasks, useEvents, useCategories, useProfile, useDailyNote, useWeeklyReviews
  store/                 uiStore.ts (estado de UI con Zustand: fecha seleccionada, etc.)
  components/
    ui/                  Button, Input, Modal, Checkbox, Badge... (sistema de diseño)
    layout/              AppShell (nav), DateNav, ProtectedRoute
    tasks/, events/, calendar/
  pages/                 Login, Signup, Onboarding, Today, Week, Month, Tasks, WeeklyReview, Settings
```

## Funcionalidades implementadas (reales, probadas de extremo a extremo)

- **Cuenta y sincronización real**: registro/login por email+contraseña, recuperación de contraseña, sesión persistente, datos ligados a la cuenta (no al dispositivo). Verificado con dos pestañas simultáneas: una tarea creada en una aparece en tiempo real en la otra sin recargar.
- **Agenda diaria**: saludo contextual, prioridades del día, eventos, tareas, notas del día (autoguardado), indicador de progreso.
- **Calendario semanal**: cuadrícula horaria real (no una lista simulando serlo), eventos solapados se colocan en carriles, línea de "ahora", eventos de todo el día en franja superior, crear evento haciendo clic en una franja horaria.
- **Calendario mensual**: vista de cuadrícula con indicadores de categoría por día.
- **Tareas**: CRUD completo, prioridad, categoría, subtareas, fecha, búsqueda, filtros (hoy/próximas/vencidas/completadas), captura rápida.
- **Tareas y eventos recurrentes**: diario/semanal (con días concretos)/mensual, con intervalo configurable. La finalización de una tarea recurrente se guarda **por fecha concreta** (`completedDates`), así que completar el lunes no afecta al miércoles — verificado manualmente.
- **Revisión semanal**: pantalla dedicada con lo que fue bien, qué mejorar y las 3 prioridades de la semana siguiente.
- **Categorías personalizables**: nombre y color, usadas de forma coherente en tareas, eventos y calendario.
- **Tema claro/oscuro/sistema**, primer día de la semana, formato de hora 12h/24h.
- **Onboarding breve** (3 pasos) sin bloquear con configuración extensa.
- **PWA instalable**: manifest + service worker verificados en producción (`https://agenda-premium-pablo.web.app`), iconografía generada a partir de una marca propia.
- **Responsive real**: probado en viewport móvil (375px) y escritorio; la vista semanal usa scroll horizontal en móvil en vez de comprimir 7 columnas hasta ser ilegibles.
- **Copia de seguridad descargable**: Ajustes → "Exportar mis datos" descarga tareas, eventos, categorías, notas y revisiones semanales en un JSON que el usuario conserva él mismo.
- **Notificaciones push reales**, con el navegador cerrado, 100% gratis, **desplegadas y corriendo**, **incluye tareas y eventos repetidos**: Web Push estándar (RFC 8291/8292, sin Firebase Cloud Messaging) + un Cloudflare Worker con cron (`*/5 * * * *`). Para lo repetido, el navegador precalcula los próximos 30 días de ocurrencias (conoce tu zona horaria, incluido el cambio de hora; el Worker en UTC no tiene por qué adivinarla) y el Worker solo va consumiendo esa lista. Verificado con logs reales de producción dos veces — suelto y repetido — no solo con tests. Ver [`worker/README.md`](./worker/README.md) para el detalle completo de la verificación.

## Limitaciones conocidas (honestas, no ocultas)

1. **Notificaciones**: hay dos capas. (a) Avisos en el navegador mientras la pestaña está abierta/en segundo plano — ahora también respetan la hora concreta de "Avisarme a las" en vez de dispararse todos de golpe al abrir la app. (b) Push real con el navegador cerrado — desplegado y verificado con ejecuciones reales en producción, para sueltos y para repetidos (ver `worker/README.md`). Solo falta por observar la notificación llegando a la pantalla de un dispositivo real: el navegador de pruebas corre en modo incógnito, donde Chrome desactiva la Push API a propósito. Para recurrentes, hay un límite real: si no abres la app en más de 30 días, esos avisos se quedan en silencio hasta que la reabras (se recalcula entonces); los eventos de todo el día nunca generan push.
2. **Recurrencia**: cubre diario/semanal/mensual con intervalo, pero no permite editar o eliminar una sola ocurrencia de una serie (edita/elimina la serie completa). El mensual se ancla al día del mes y se ajusta ("clampa") en meses más cortos, en vez de seguir reglas RFC 5545 completas.
3. **Sin arrastrar y soltar** para reordenar tareas — el brief lo marcaba como condicional ("cuando resulte apropiado"); se priorizó tiempo en la cuadrícula horaria semanal, que tenía más impacto visual y funcional.
4. **Tamaño de bundle**: ~290 KB gzip en el primer build; no se ha aplicado code-splitting todavía (quedaría como siguiente paso de rendimiento, no bloqueante para uso normal).
5. **Cuenta de prueba**: para verificar todo el flujo (registro → onboarding → sincronización → despliegue) usé una cuenta desechable (`pablo.qa.agenda@example.test`) con datos de prueba. Crea tu propia cuenta con tu email real para empezar a usar la app de verdad; puedes borrar esa cuenta de prueba desde la consola de Firebase cuando quieras.

## Cómo ejecutar en local

```bash
npm install
npm run dev
```

## Tests

El motor de recurrencia (`lib/recurrence.ts`) y la agregación diaria (`lib/agenda.ts`) tienen tests automáticos — es la lógica más delicada del proyecto, la que decide si una tarea repetida "toca hoy" o no, y no basta con probarlo a ojo en el navegador.

```bash
npm run test
```
16 tests: diario/semanal/mensual con distintos intervalos, selección de días de la semana, el límite `until`, el "clamp" de fin de mes, y la mezcla de tareas/eventos recurrentes y sueltos en `tasksForDate`/`eventsForDate`.

## Cómo desplegar cambios

```bash
npm run build
```
Y pedir el despliegue a través del MCP de Firebase (`firebase deploy --only hosting` si usas la CLI directamente).

## Panel del proyecto

- Firebase Console: https://console.firebase.google.com/project/agenda-premium-pablo
- Worker de notificaciones push: `agenda-premium-reminders` en Cloudflare, desplegado y corriendo — ver `worker/README.md` para la verificación.
