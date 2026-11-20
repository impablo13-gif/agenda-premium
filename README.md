# AUREL

*Your life, beautifully organised.*

Sistema operativo personal: calendario, tareas, hábitos, finanzas, fuerza, nutrición, bienestar, objetivos, estudio y segundo cerebro, todo en una sola PWA instalable, sincronizada entre dispositivos con cuenta real, sin coste (capa gratuita de Firebase).

**App en producción:** https://agenda-premium-pablo.web.app

Ver también [`RESEARCH.md`](./RESEARCH.md) para la investigación de mercado que fundamenta las decisiones de producto.

## Stack técnico y por qué

| Decisión | Alternativas evaluadas | Por qué esta |
|---|---|---|
| **PWA (Vite + React + TS)** en vez de apps nativas | React Native, Flutter, apps nativas separadas | Un único código para móvil y escritorio, instalable, sin fricción de App Store/Play Store, coste de mantenimiento mucho menor. |
| **Firebase** (Auth + Firestore + Hosting) | Supabase | Opción gratuita sin tener que crear claves a mano — el MCP de Firebase permitió crear el proyecto, la app y las credenciales de forma autónoma. Firestore ofrece sincronización en tiempo real y caché offline persistente de fábrica. |
| **Firestore con `persistentLocalCache`** | localStorage, IndexedDB manual | Los datos nunca viven *solo* en el dispositivo: cada lectura/escritura pasa por Firestore, que cachea localmente para que la app funcione offline y se reconcilie sola al recuperar conexión. |
| **Tailwind v4 + tokens CSS propios (sistema de diseño AUREL)** | Librería de componentes (MUI, Chakra...) | Control total de la identidad visual (tipografía Sora/Inter/IBM Plex Mono, acentos por módulo, glassmorphism contenido) sin arrastrar el lenguaje visual de un design system ajeno. Cambiar solo los *valores* de los tokens reskina toda la app sin tocar componentes. |
| **Gráficas SVG hechas a mano** (`lib/charts.ts` + `components/charts/`) | Librería de gráficas (Recharts, Chart.js...) | Dashboards ricos (donut, gauge segmentado, sparkline, heatmap) sin añadir ninguna dependencia nueva — respeta el presupuesto 0€. |
| **Balances derivados, nunca guardados** (Finanzas) | Guardar el saldo y actualizarlo en cada movimiento | El saldo de cada cuenta se recalcula siempre a partir de `balanceBase` + movimientos; así una edición o borrado nunca desincroniza el saldo guardado. |
| **Recurrencia calculada en cliente** (no se "explota" en Firestore) | Generar un documento por cada ocurrencia futura | Evita escrituras ilimitadas y mantiene editable la regla de recurrencia desde un único documento. Limitación conocida: no soporta editar una sola ocurrencia de una serie. |
| **Cloudflare Worker (cron) + Web Push estándar** para push real | Firebase Cloud Functions + FCM | Functions programadas exigen el plan de pago Blaze; Web Push (RFC 8291/8292) con Web Crypto evita esa dependencia — ver `worker/README.md`. |

## Módulos

| Módulo | Qué hace |
|---|---|
| **Hoy** | Centro de mando diario: progreso del día, prioridades, agenda, tareas, notas, estado de cada área (fuerza/nutrición/estudio/bienestar) y racha de constancia. |
| **Semana / Mes** | Calendario con cuadrícula horaria real (carriles para solapes, línea de "ahora") y vista mensual. |
| **Tareas** | CRUD completo, prioridad, categoría, subtareas, recurrencia, filtros, captura rápida. |
| **Hábitos** | Seguimiento de hábitos con rachas y mapa de calor de constancia (30 días). |
| **Finanzas** | Cuentas, movimientos, saldo derivado en tiempo real, gasto por categoría, presupuestos mensuales. |
| **Fuerza** | Rutina, sesiones de entrenamiento, volumen y progresión. |
| **Nutrición** | Diario de comidas con búsqueda en Open Food Facts, objetivos calóricos y de macros. |
| **Bienestar** | Check-in diario de sueño, energía y estado de ánimo. |
| **Objetivos** | Metas anuales, trimestrales, mensuales y semanales con progreso. |
| **Estudio** | Temario de la oposición, repaso espaciado y dominio por tema. |
| **Segundo cerebro** | Notas, ideas y referencias. |
| **Resumen (Insights)** | Vista agregada de constancia y progreso entre todos los módulos. |
| **Ajustes** | Tema, preferencias, copia de seguridad, notificaciones y visibilidad de módulos (cualquier módulo opcional se puede ocultar de la navegación sin borrar sus datos). |

Cada módulo tiene su propio color de acento (tokens `--mod-*` en `src/index.css`) sobre el mismo "chrome" compartido (fondo, superficie, texto, bordes), así que la app se siente una sola cosa, no una colección de apps pegadas.

## Estructura del proyecto

```
src/
  types.ts              Modelo de datos (Task, CalendarEvent, Recurrence, UserProfile...)
  lib/                   firebase.ts, auth.tsx, date.ts, recurrence.ts, agenda.ts, notifications.ts,
                         insights.ts, modules.ts, moduleAccent.ts, charts.ts, finance.ts, strength.ts,
                         nutrition.ts, wellness.ts, goals.ts, habits.ts, study.ts...
  hooks/                 un hook por colección (useTasks, useEvents, useProfile, useFinance,
                         useStrength, useNutrition, useWellness, useGoals, useHabits, useStudy...)
  store/                 uiStore.ts (estado de UI con Zustand)
  components/
    ui/                  Button, Input, Modal, Card, MetricCard, Switch, Badge... (sistema de diseño AUREL)
    charts/               DonutChart, RadialProgress, Sparkline, SegmentedGauge, HeatmapStrip
    layout/              AppShell (nav), DateNav, ProtectedRoute
    home/                AreaStatusChip y demás piezas del centro de mando "Hoy"
    tasks/, events/, calendar/
  pages/                 Login, Signup, Onboarding, Today, Week, Month, Tasks, Habits, Finance,
                         Strength, Nutrition, Wellness, Goals, Study, Notes, Insights, WeeklyReview, Settings
```

## Funcionalidades implementadas (reales, probadas de extremo a extremo)

- **Cuenta y sincronización real**: registro/login por email+contraseña, recuperación de contraseña, sesión persistente, datos ligados a la cuenta (no al dispositivo). Verificado con dos pestañas simultáneas.
- **Agenda diaria**: saludo contextual, prioridades, eventos, tareas, notas del día (autoguardado), progreso del día con gauge.
- **Calendario semanal y mensual**: cuadrícula horaria real, eventos solapados en carriles, línea de "ahora", indicadores de categoría por día.
- **Tareas y eventos recurrentes**: diario/semanal/mensual con intervalo configurable; completar una ocurrencia se guarda por fecha concreta (`completedDates`), sin afectar al resto de la serie.
- **Hábitos**: rachas y mapa de calor de 30 días.
- **Finanzas**: cuentas con saldo siempre derivado de los movimientos (nunca desincronizado), gasto por categoría en donut, presupuesto mensual por categoría con barra de progreso.
- **Fuerza**: rutina por días, registro de sesiones, sparkline de volumen.
- **Nutrición**: diario de comidas con edición real (no borrar-y-recrear), objetivos diarios, búsqueda de productos reales en Open Food Facts (foto, marca, kcal/macros por 100g, escalado automático a la cantidad que pongas).
- **Bienestar**: check-in diario con anillos de progreso (sueño/energía/ánimo).
- **Objetivos**: metas por horizonte temporal con progreso medio.
- **Estudio**: temario con dominio por tema, repasos del día y búsqueda por número/título/ejercicio.
- **Segundo cerebro**: notas e ideas sueltas.
- **Resumen (Insights)**: constancia semanal y estadísticas agregadas entre módulos.
- **Visibilidad de módulos**: cualquier módulo opcional se puede ocultar desde Ajustes sin perder sus datos.
- **Revisión semanal**: qué fue bien, qué mejorar, prioridades de la semana siguiente.
- **Tema claro/oscuro/sistema**, primer día de la semana, formato de hora 12h/24h.
- **Onboarding breve** sin bloquear con configuración extensa.
- **PWA instalable**: manifest + service worker en producción, iconografía propia (el gauge segmentado de los dashboards es también el icono de la app).
- **Responsive real**: probado en móvil (375px, nav inferior flotante) y escritorio (sidebar fija).
- **Copia de seguridad descargable**: Ajustes → "Exportar mis datos" descarga toda la actividad en un JSON que el usuario conserva él mismo.
- **Notificaciones push reales**, con el navegador cerrado, 100% gratis, desplegadas y corriendo, incluye tareas y eventos repetidos: Web Push estándar (RFC 8291/8292) + Cloudflare Worker con cron (`*/5 * * * *`). Ver [`worker/README.md`](./worker/README.md) para el detalle de la verificación.

## Limitaciones conocidas (honestas, no ocultas)

1. **Notificaciones**: push real desplegado y verificado en producción, para sueltos y repetidos. Falta por observar la notificación llegando a un dispositivo real (el navegador de pruebas corre en incógnito, donde Chrome desactiva la Push API). Para recurrentes, si no abres la app en más de 30 días esos avisos se quedan en silencio hasta reabrirla; los eventos de todo el día nunca generan push.
2. **Recurrencia**: diario/semanal/mensual con intervalo, pero no permite editar o eliminar una sola ocurrencia de una serie. El mensual se ancla al día del mes y se "clampa" en meses más cortos, sin reglas RFC 5545 completas.
3. **Fuerza**: hay cronómetro de descanso, calculadora de discos y duración real de la sesión (desde que abres el registro hasta que la finalizas), pero no periodización automática ni mapa corporal.
4. **Nutrición**: la búsqueda usa [Open Food Facts](https://world.openfoodfacts.org/) (gratis, sin clave, catálogo colaborativo) directamente desde el navegador — es un servicio de terceros sin SLA, así que alguna búsqueda puntual puede fallar (se avisa en la propia app, no se simula un resultado falso) o un producto puede no estar en su base de datos; en ambos casos siempre puedes añadir el alimento a mano. No hay todavía recetas ni lista de la compra.
5. **Sin arrastrar y soltar** para reordenar tareas — se priorizó la cuadrícula horaria semanal, de más impacto visual y funcional.
6. **Cuenta de prueba**: el flujo completo (registro → onboarding → sincronización → despliegue) se verificó con una cuenta desechable de prueba, no con la cuenta real del usuario — por diseño, nunca se maneja la contraseña real de producción desde el asistente.

## Cómo ejecutar en local

```bash
npm install
npm run dev
```

## Tests

La lógica pura vive en `lib/*.ts`, cada uno con su `*.test.ts` junto al archivo — es lo más delicado del proyecto (recurrencia, agregación diaria, saldo de cuentas, dominio de temas, rachas de hábitos...) y no basta con probarlo a ojo en el navegador.

```bash
npm run test
```

## Cómo desplegar cambios

```bash
npm run build
```
Y pedir el despliegue a través del MCP de Firebase (`firebase deploy --only hosting` si usas la CLI directamente).

## Panel del proyecto

- Firebase Console: https://console.firebase.google.com/project/agenda-premium-pablo
- Worker de notificaciones push: `agenda-premium-reminders` en Cloudflare, desplegado y corriendo — ver `worker/README.md` para la verificación.
