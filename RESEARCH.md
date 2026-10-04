# Investigación de mercado — Agenda Premium

> Nota de alcance: esta es una síntesis cualitativa basada en conocimiento general de producto y en las búsquedas listadas en "Fuentes" (octubre 2026). No incluye porcentajes, puntuaciones ni citas textuales de usuarios que no estén respaldadas por una fuente verificable — donde la fuente da un dato concreto, se referencia.

## 1. Aplicaciones digitales analizadas

| Producto | Fortalezas | Debilidades | Elementos a incorporar | Oportunidad detectada |
|---|---|---|---|---|
| **Things 3** | Diseño extremadamente pulido, enfoque "Today" claro, curva de aprendizaje mínima | Solo Apple (sin Windows/Web), sin colaboración, pago único por plataforma | La claridad del "Today view" como pantalla de entrada | Igualar su pulido visual pero sin excluir plataformas |
| **TickTick** | Todo-en-uno: tareas + calendario + hábitos + Pomodoro + matriz Eisenhower, multiplataforma real | Interfaz percibida como "más recargada" frente a Things 3 | Hábitos y calendario integrados en una sola app | Conseguir la amplitud de TickTick sin perder la limpieza visual de Things 3 |
| **Todoist** | Mejor procesado de lenguaje natural para fechas/recurrencia, confianza multiplataforma | Funcionalidad de calendario más limitada | Captura rápida de tareas con lenguaje natural | Replicar la velocidad de captura como gesto principal |
| **Sunsama** | Ritual diario estructurado (planificación mañana/tarde), muy valorado para disciplina | App móvil señalada como poco fiable para editar tareas; precio alto (~$20-22/mes); revisión solo semanal, sin objetivos mensuales/trimestrales | El ritual de planificación diaria como parte del flujo, no como producto aparte | Dar el ritual de Sunsama gratis y con una app móvil que sí funcione bien |
| **Notion Calendar** | Gratuito, integración con bases de datos de Notion, sin muro de pago en el calendario | Depende del ecosistema Notion para su mayor valor | Vincular tareas/notas directamente a eventos | Ofrecer esa conexión nota-evento sin necesitar otra herramienta externa |
| **Fantastical** | Entrada de eventos en lenguaje natural, buen diseño en Apple | Precio por suscripción, ecosistema Apple | Lenguaje natural para eventos | Mismo patrón de entrada, multiplataforma |
| **Google Calendar** | Estándar de facto, fiabilidad de sincronización, gratuito | Diseño genérico, poca gestión de tareas real | Fiabilidad de sincronización como no-negociable | Usar su modelo mental de vistas (día/semana/mes) como base familiar |
| **Any.do** | Combina tareas y calendario de forma simple, buen onboarding | Funcionalidades avanzadas detrás de paywall agresivo | Onboarding breve y guiado | Mantener funciones clave fuera de un paywall agresivo |

## 2. Agendas físicas analizadas

| Sistema | Qué aporta | Qué trasladamos al digital |
|---|---|---|
| **Hobonichi Techo (Cousin)** | Páginas diarias con franjas horarias, estructura anual+mensual+semanal+diaria en un solo objeto | Jerarquía de vistas (año→mes→semana→día) coherente y siempre accesible |
| **Passion Planner** | Metodología de metas ("passion planning"), prompts semanales/mensuales de reflexión | Espacio de reflexión/objetivos ligado a la revisión semanal, sin que sea obligatorio |
| **Bullet Journal** | Total flexibilidad, migración manual de tareas no completadas como ritual consciente | Reprogramación explícita y visible de tareas pendientes, nunca tareas que "desaparecen" |
| **Full Focus Planner (referencia de revisión semanal)** | Ritual de revisión: celebrar logros + identificar mejoras | Pantalla de revisión semanal corta, con lo completado y lo pendiente |
| **Moleskine / agendas semanales clásicas** | Vista semanal como unidad de planificación por defecto | Vista semanal como vista por defecto en escritorio |

## 3. Oportunidades detectadas

1. **Ningún competidor combina bien** disciplina de planificación diaria (Sunsama) + amplitud funcional (TickTick) + pulido visual (Things 3) + multiplataforma real y gratuito (Notion Calendar / Google Calendar).
2. El ritual de *reflexión/revisión* de las agendas físicas (Passion Planner, Bullet Journal, Full Focus) está prácticamente ausente en las apps digitales más populares, o aparece solo en planes de pago caros (Sunsama).
3. Las quejas recurrentes en apps "todo en uno" (TickTick) son de saturación visual; las quejas en apps minimalistas (Things 3) son de falta de plataforma. Hay espacio para minimalismo multiplataforma.
4. La reprogramación de tareas vencidas es un punto de fricción citado de forma recurrente (tareas que "se pierden" al cambiar de fecha) — es una regla explícita de nuestro producto (sección 5.3 del brief) evitarlo.

## 4. Propuesta de valor propia

**Agenda Premium** es la agenda diaria con el ritual de planificación de una Sunsama, la amplitud de una TickTick y el acabado visual de una Things 3 — gratuita, multiplataforma (PWA instalable) y con tus datos sincronizados de verdad entre dispositivos mediante una cuenta personal (Firebase Auth + Firestore), no solo guardados en el navegador.

No reinventamos la gestión de tareas: ordenamos lo que ya funciona (vista diaria como ritual, semana como unidad de planificación, revisión semanal breve) detrás de una interfaz calmada, sin paneles de administración ni gamificación infantil.

## Fuentes consultadas (octubre 2026)

- [TickTick vs Things 3: Which To-Do App Is Better in 2026?](https://nerdynav.com/ticktick-vs-things-3/)
- [Todoist vs TickTick vs Things 3 in 2026](https://top-apps-list.com/articles/todoist-vs-ticktick-vs-things-3/)
- [Todoist vs Things 3 vs TickTick: Which Task Manager Actually Helps Professionals?](https://finlyinsights.com/todoist-vs-things-3-vs-ticktick/)
- [Sunsama Review 2026: Features, Pricing, Pros and Cons](https://clickup.com/learn/topic/productivity/tools/sunsama/)
- [Sunsama Reviews (2026) — Saner.ai](https://www.saner.ai/blogs/sunsama-reviews)
- [Notion Calendar vs Sunsama (2026)](https://ai-tool-compare-nu.vercel.app/compare/notion-calendar-vs-sunsama/)
- [The Ultimate Guide To Hobonichi Planners & Covers](https://www.galenleather.com/blogs/news/hobonichi-planners-guide)
- [Passion Planner Weekly Vs Hobonichi Techo Cousin](https://rosyrespark.com/passion-planner-weekly-vs-hobonichi-techo-cousin/)
