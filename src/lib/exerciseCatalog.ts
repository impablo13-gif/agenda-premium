import type { ExerciseCatalogItem, MovementPattern } from "../types"

export const PATTERN_LABEL: Record<MovementPattern, string> = {
  sentadilla: "Sentadilla",
  bisagra_cadera: "Bisagra de cadera",
  empuje_horizontal: "Empuje horizontal",
  empuje_vertical: "Empuje vertical",
  traccion_horizontal: "Tracción horizontal",
  traccion_vertical: "Tracción vertical",
  aislamiento: "Aislamiento",
  core: "Core",
  acarreo: "Acarreo",
  pliometrico: "Pliométrico",
  movilidad: "Movilidad",
  cardio: "Cardio",
}

// Curated exercise library, ported from the standalone "Fuerza" training app
// (one movement pattern + the muscle groups it trains + the equipment it
// needs per exercise). Pure data — no React here.
export const EXERCISE_CATALOG: ExerciseCatalogItem[] = [
  { id: "sentadilla-barra", name: "Sentadilla con barra", pattern: "sentadilla", muscleGroups: ["piernas", "core"], equipment: ["barra", "rack"] },
  { id: "sentadilla-frontal", name: "Sentadilla frontal", pattern: "sentadilla", muscleGroups: ["piernas", "core"], equipment: ["barra", "rack"] },
  { id: "sentadilla-goblet", name: "Sentadilla goblet", pattern: "sentadilla", muscleGroups: ["piernas", "core"], equipment: ["mancuerna", "kettlebell"] },
  { id: "sentadilla-smith", name: "Sentadilla en máquina Smith", pattern: "sentadilla", muscleGroups: ["piernas"], equipment: ["máquina"] },
  { id: "sentadilla-bulgara", name: "Sentadilla búlgara", pattern: "sentadilla", muscleGroups: ["piernas", "core"], equipment: ["mancuernas", "banco"] },
  { id: "prensa-piernas", name: "Prensa de piernas", pattern: "sentadilla", muscleGroups: ["piernas"], equipment: ["máquina"] },
  { id: "zancada-caminando", name: "Zancada caminando", pattern: "sentadilla", muscleGroups: ["piernas", "core"], equipment: ["mancuernas", "peso corporal"] },
  { id: "step-up", name: "Step-up a banco", pattern: "sentadilla", muscleGroups: ["piernas"], equipment: ["banco", "mancuernas"] },
  { id: "sentadilla-pistol", name: "Sentadilla a una pierna (pistol asistida)", pattern: "sentadilla", muscleGroups: ["piernas", "core"], equipment: ["peso corporal"] },
  { id: "sentadilla-silla", name: "Sentadilla a silla", pattern: "sentadilla", muscleGroups: ["piernas"], equipment: ["peso corporal"] },
  { id: "peso-muerto", name: "Peso muerto convencional", pattern: "bisagra_cadera", muscleGroups: ["espalda", "piernas", "core"], equipment: ["barra"] },
  { id: "peso-muerto-sumo", name: "Peso muerto sumo", pattern: "bisagra_cadera", muscleGroups: ["piernas", "espalda"], equipment: ["barra"] },
  { id: "peso-muerto-rumano", name: "Peso muerto rumano", pattern: "bisagra_cadera", muscleGroups: ["piernas", "espalda"], equipment: ["barra", "mancuernas"] },
  { id: "peso-muerto-mancuernas", name: "Peso muerto con mancuernas", pattern: "bisagra_cadera", muscleGroups: ["piernas", "espalda"], equipment: ["mancuernas"] },
  { id: "peso-muerto-unilateral", name: "Peso muerto a una pierna", pattern: "bisagra_cadera", muscleGroups: ["piernas", "core"], equipment: ["mancuernas", "peso corporal"] },
  { id: "hip-thrust", name: "Hip thrust", pattern: "bisagra_cadera", muscleGroups: ["piernas", "core"], equipment: ["barra", "banco"] },
  { id: "puente-gluteo", name: "Puente de glúteo", pattern: "bisagra_cadera", muscleGroups: ["piernas", "core"], equipment: ["peso corporal"] },
  { id: "kettlebell-swing", name: "Swing con kettlebell", pattern: "bisagra_cadera", muscleGroups: ["piernas", "espalda", "cardio"], equipment: ["kettlebell"] },
  { id: "buenos-dias", name: "Buenos días con banda", pattern: "bisagra_cadera", muscleGroups: ["espalda", "piernas"], equipment: ["bandas"] },
  { id: "press-banca", name: "Press de banca con barra", pattern: "empuje_horizontal", muscleGroups: ["pecho", "brazos", "hombros"], equipment: ["barra", "banco"] },
  { id: "press-banca-mancuernas", name: "Press de banca con mancuernas", pattern: "empuje_horizontal", muscleGroups: ["pecho", "brazos", "hombros"], equipment: ["mancuernas", "banco"] },
  { id: "press-pecho-maquina", name: "Press de pecho en máquina", pattern: "empuje_horizontal", muscleGroups: ["pecho", "brazos"], equipment: ["máquina"] },
  { id: "flexiones", name: "Flexiones de brazos", pattern: "empuje_horizontal", muscleGroups: ["pecho", "brazos", "core"], equipment: ["peso corporal"] },
  { id: "press-banca-inclinado", name: "Press inclinado con mancuernas", pattern: "empuje_horizontal", muscleGroups: ["pecho", "hombros", "brazos"], equipment: ["mancuernas", "banco"] },
  { id: "aperturas-mancuerna", name: "Aperturas con mancuernas", pattern: "empuje_horizontal", muscleGroups: ["pecho"], equipment: ["mancuernas", "banco"] },
  { id: "cruces-polea", name: "Cruces en polea", pattern: "empuje_horizontal", muscleGroups: ["pecho"], equipment: ["polea"] },
  { id: "fondos-paralelas", name: "Fondos en paralelas", pattern: "empuje_horizontal", muscleGroups: ["pecho", "brazos"], equipment: ["paralelas", "peso corporal"] },
  { id: "press-militar", name: "Press militar con barra", pattern: "empuje_vertical", muscleGroups: ["hombros", "brazos", "core"], equipment: ["barra"] },
  { id: "press-militar-mancuernas", name: "Press militar con mancuernas", pattern: "empuje_vertical", muscleGroups: ["hombros", "brazos"], equipment: ["mancuernas"] },
  { id: "press-arnold", name: "Press Arnold", pattern: "empuje_vertical", muscleGroups: ["hombros", "brazos"], equipment: ["mancuernas"] },
  { id: "press-hombro-maquina", name: "Press de hombro en máquina", pattern: "empuje_vertical", muscleGroups: ["hombros", "brazos"], equipment: ["máquina"] },
  { id: "pino-flexiones", name: "Flexiones pino (pike push-up)", pattern: "empuje_vertical", muscleGroups: ["hombros", "brazos", "core"], equipment: ["peso corporal"] },
  { id: "press-hombro-banda", name: "Press de hombro con banda", pattern: "empuje_vertical", muscleGroups: ["hombros", "brazos"], equipment: ["bandas"] },
  { id: "remo-barra", name: "Remo con barra", pattern: "traccion_horizontal", muscleGroups: ["espalda", "brazos"], equipment: ["barra"] },
  { id: "remo-mancuerna", name: "Remo con mancuerna a una mano", pattern: "traccion_horizontal", muscleGroups: ["espalda", "brazos"], equipment: ["mancuerna", "banco"] },
  { id: "remo-polea", name: "Remo en polea baja", pattern: "traccion_horizontal", muscleGroups: ["espalda", "brazos"], equipment: ["polea"] },
  { id: "remo-maquina", name: "Remo en máquina", pattern: "traccion_horizontal", muscleGroups: ["espalda", "brazos"], equipment: ["máquina"] },
  { id: "remo-banda", name: "Remo sentado con banda", pattern: "traccion_horizontal", muscleGroups: ["espalda", "brazos"], equipment: ["bandas"] },
  { id: "remo-invertido", name: "Remo invertido (TRX/barra baja)", pattern: "traccion_horizontal", muscleGroups: ["espalda", "brazos", "core"], equipment: ["peso corporal", "barra baja"] },
  { id: "face-pull", name: "Face pull en polea", pattern: "traccion_horizontal", muscleGroups: ["hombros", "espalda"], equipment: ["polea"] },
  { id: "dominadas", name: "Dominadas", pattern: "traccion_vertical", muscleGroups: ["espalda", "brazos"], equipment: ["barra de dominadas"] },
  { id: "dominadas-supinas", name: "Dominadas supinas", pattern: "traccion_vertical", muscleGroups: ["espalda", "brazos"], equipment: ["barra de dominadas"] },
  { id: "jalon-pecho", name: "Jalón al pecho en polea", pattern: "traccion_vertical", muscleGroups: ["espalda", "brazos"], equipment: ["polea"] },
  { id: "dominadas-banda", name: "Dominadas asistidas con banda", pattern: "traccion_vertical", muscleGroups: ["espalda", "brazos"], equipment: ["barra de dominadas", "bandas"] },
  { id: "curl-biceps-barra", name: "Curl de bíceps con barra", pattern: "aislamiento", muscleGroups: ["brazos"], equipment: ["barra"] },
  { id: "curl-biceps-mancuernas", name: "Curl de bíceps con mancuernas", pattern: "aislamiento", muscleGroups: ["brazos"], equipment: ["mancuernas"] },
  { id: "curl-martillo", name: "Curl martillo", pattern: "aislamiento", muscleGroups: ["brazos"], equipment: ["mancuernas"] },
  { id: "curl-biceps-banda", name: "Curl de bíceps con banda", pattern: "aislamiento", muscleGroups: ["brazos"], equipment: ["bandas"] },
  { id: "triceps-polea", name: "Extensión de tríceps en polea", pattern: "aislamiento", muscleGroups: ["brazos"], equipment: ["polea"] },
  { id: "press-frances", name: "Press francés", pattern: "aislamiento", muscleGroups: ["brazos"], equipment: ["barra", "banco"] },
  { id: "triceps-banda", name: "Extensión de tríceps con banda", pattern: "aislamiento", muscleGroups: ["brazos"], equipment: ["bandas"] },
  { id: "patada-triceps", name: "Patada de tríceps", pattern: "aislamiento", muscleGroups: ["brazos"], equipment: ["mancuernas"] },
  { id: "fondos-banco", name: "Fondos en banco", pattern: "aislamiento", muscleGroups: ["brazos", "pecho"], equipment: ["banco", "peso corporal"] },
  { id: "elevaciones-laterales", name: "Elevaciones laterales con mancuernas", pattern: "aislamiento", muscleGroups: ["hombros"], equipment: ["mancuernas"] },
  { id: "elevaciones-laterales-banda", name: "Elevaciones laterales con banda", pattern: "aislamiento", muscleGroups: ["hombros"], equipment: ["bandas"] },
  { id: "elevaciones-laterales-polea", name: "Elevaciones laterales en polea", pattern: "aislamiento", muscleGroups: ["hombros"], equipment: ["polea"] },
  { id: "pajaros", name: "Pájaros con mancuernas", pattern: "aislamiento", muscleGroups: ["hombros", "espalda"], equipment: ["mancuernas"] },
  { id: "extension-cuadriceps", name: "Extensión de cuádriceps en máquina", pattern: "aislamiento", muscleGroups: ["piernas"], equipment: ["máquina"] },
  { id: "curl-femoral", name: "Curl femoral en máquina", pattern: "aislamiento", muscleGroups: ["piernas"], equipment: ["máquina"] },
  { id: "gemelos-pie", name: "Elevación de gemelos de pie", pattern: "aislamiento", muscleGroups: ["piernas"], equipment: ["máquina", "peso corporal"] },
  { id: "gemelos-sentado", name: "Elevación de gemelos sentado", pattern: "aislamiento", muscleGroups: ["piernas"], equipment: ["máquina", "mancuernas"] },
  { id: "encogimientos", name: "Encogimientos de trapecio", pattern: "aislamiento", muscleGroups: ["hombros", "espalda"], equipment: ["mancuernas", "barra"] },
  { id: "plancha", name: "Plancha abdominal", pattern: "core", muscleGroups: ["core"], equipment: ["peso corporal"] },
  { id: "plancha-lateral", name: "Plancha lateral", pattern: "core", muscleGroups: ["core"], equipment: ["peso corporal"] },
  { id: "rueda-abdominal", name: "Rueda abdominal (ab wheel)", pattern: "core", muscleGroups: ["core"], equipment: ["rueda abdominal"] },
  { id: "dead-bug", name: "Dead bug", pattern: "core", muscleGroups: ["core"], equipment: ["peso corporal"] },
  { id: "bird-dog", name: "Bird dog", pattern: "core", muscleGroups: ["core", "espalda"], equipment: ["peso corporal"] },
  { id: "pallof-press", name: "Pallof press", pattern: "core", muscleGroups: ["core"], equipment: ["bandas", "polea"] },
  { id: "crunch-abdominal", name: "Crunch abdominal", pattern: "core", muscleGroups: ["core"], equipment: ["peso corporal"] },
  { id: "elevacion-piernas", name: "Elevación de piernas colgado", pattern: "core", muscleGroups: ["core"], equipment: ["barra de dominadas"] },
  { id: "russian-twist", name: "Giro ruso (russian twist)", pattern: "core", muscleGroups: ["core"], equipment: ["peso corporal", "mancuerna"] },
  { id: "farmer-walk", name: "Farmer walk (paseo de granjero)", pattern: "acarreo", muscleGroups: ["brazos", "core", "piernas"], equipment: ["mancuernas", "kettlebells"] },
  { id: "suitcase-carry", name: "Suitcase carry (a un lado)", pattern: "acarreo", muscleGroups: ["core", "brazos"], equipment: ["mancuerna", "kettlebell"] },
  { id: "carry-zona-ataque", name: "Paseo con kettlebell en zona de ataque", pattern: "acarreo", muscleGroups: ["hombros", "core"], equipment: ["kettlebells"] },
  { id: "salto-cajon", name: "Salto al cajón (box jump)", pattern: "pliometrico", muscleGroups: ["piernas", "core"], equipment: ["cajón pliométrico"] },
  { id: "sentadilla-salto", name: "Sentadilla con salto", pattern: "pliometrico", muscleGroups: ["piernas"], equipment: ["peso corporal"] },
  { id: "zancada-salto", name: "Zancada con salto (split jump)", pattern: "pliometrico", muscleGroups: ["piernas"], equipment: ["peso corporal"] },
  { id: "skater-jumps", name: "Skater jumps (saltos laterales)", pattern: "pliometrico", muscleGroups: ["piernas", "core"], equipment: ["peso corporal"] },
  { id: "saltos-comba", name: "Saltos a la comba", pattern: "pliometrico", muscleGroups: ["piernas", "cardio"], equipment: ["comba"] },
  { id: "movilidad-cadera-90-90", name: "Movilidad de cadera 90/90", pattern: "movilidad", muscleGroups: ["piernas", "core"], equipment: ["peso corporal"] },
  { id: "estiramiento-flexor-cadera", name: "Estiramiento de flexor de cadera", pattern: "movilidad", muscleGroups: ["piernas"], equipment: ["peso corporal"] },
  { id: "movilidad-tobillo", name: "Movilidad de tobillo (rodilla a pared)", pattern: "movilidad", muscleGroups: ["piernas"], equipment: ["peso corporal"] },
  { id: "gato-camello", name: "Gato-camello (movilidad lumbar)", pattern: "movilidad", muscleGroups: ["espalda", "core"], equipment: ["peso corporal"] },
  { id: "circulos-hombro", name: "Círculos de hombro con banda", pattern: "movilidad", muscleGroups: ["hombros"], equipment: ["bandas"] },
  { id: "carrera-continua", name: "Carrera continua", pattern: "cardio", muscleGroups: ["cardio", "piernas"], equipment: ["ninguno"] },
  { id: "cinta-intervalos", name: "Cinta de correr (intervalos)", pattern: "cardio", muscleGroups: ["cardio", "piernas"], equipment: ["máquina"] },
  { id: "eliptica", name: "Elíptica", pattern: "cardio", muscleGroups: ["cardio", "piernas"], equipment: ["máquina"] },
  { id: "bicicleta-estatica", name: "Bicicleta estática", pattern: "cardio", muscleGroups: ["cardio", "piernas"], equipment: ["máquina"] },
  { id: "remo-ergometro", name: "Remo ergómetro", pattern: "cardio", muscleGroups: ["cardio", "espalda", "piernas"], equipment: ["máquina"] },
  { id: "hiit-circuito", name: "Circuito HIIT (bodyweight)", pattern: "cardio", muscleGroups: ["cardio", "core", "piernas"], equipment: ["peso corporal"] },
]

export function normalizeExerciseName(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9ñ ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

/** Looks up by exact name (accent/case-insensitive) in the catalog + the user's custom exercises. */
export function findCatalogExercise(name: string, custom: ExerciseCatalogItem[] = []): ExerciseCatalogItem | null {
  const target = normalizeExerciseName(name)
  if (!target) return null
  return [...EXERCISE_CATALOG, ...custom].find((e) => normalizeExerciseName(e.name) === target) ?? null
}

export function searchCatalogExercises(query: string, custom: ExerciseCatalogItem[] = []): ExerciseCatalogItem[] {
  const target = normalizeExerciseName(query)
  const all = [...custom, ...EXERCISE_CATALOG]
  if (!target) return all
  return all.filter((e) => normalizeExerciseName(e.name).includes(target))
}
