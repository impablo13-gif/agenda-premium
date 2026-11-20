export type Priority = "none" | "low" | "medium" | "high"

export type CategoryColor =
  | "sage"
  | "blue"
  | "mauve"
  | "ochre"
  | "terracotta"
  | "slate"

export interface Category {
  id: string
  name: string
  color: CategoryColor
}

export type RecurrenceFreq = "daily" | "weekly" | "monthly"

export interface Recurrence {
  freq: RecurrenceFreq
  interval: number
  /** 0=Sunday..6=Saturday, only used for weekly */
  byDay?: number[]
  /** ISO date string, occurrences on/after this date */
  startDate: string
  /** ISO date string, inclusive end of recurrence, null = forever */
  until: string | null
}

export interface Subtask {
  id: string
  title: string
  done: boolean
}

export interface Task {
  id: string
  title: string
  notes: string
  done: boolean
  /** ISO date (yyyy-MM-dd), null = inbox / no date */
  dueDate: string | null
  /** "Remind me at" time (HH:mm) in the device's local time, for display/editing. */
  reminderTime: string | null
  /**
   * Absolute UTC instant for reminderTime + dueDate, computed client-side
   * (the browser knows the local timezone; the Cloudflare Worker that sends
   * push reminders runs in UTC and must not guess it). Only supported for
   * non-recurring tasks in v1 — see worker/README.md.
   */
  reminderAt: string | null
  /** Set by the push worker once it has sent this one-time reminder. */
  reminderPushed: boolean
  /**
   * For recurring tasks only: absolute UTC instants (ISO) for the next
   * occurrences' reminderTime, computed client-side (same timezone reason
   * as reminderAt) and refreshed periodically while the app is open. The
   * push worker pops the soonest due entry off this array after sending —
   * see worker/README.md for the "must reopen the app sometimes" tradeoff
   * this implies.
   */
  upcomingReminders: string[]
  priority: Priority
  categoryId: string | null
  subtasks: Subtask[]
  recurrence: Recurrence | null
  /** For recurring tasks: dates (yyyy-MM-dd) on which this occurrence was completed */
  completedDates: string[]
  order: number
  createdAt: number
  updatedAt: number
}

export interface CalendarEvent {
  id: string
  title: string
  notes: string
  /** ISO datetime */
  start: string
  /** ISO datetime */
  end: string
  allDay: boolean
  categoryId: string | null
  recurrence: Recurrence | null
  /** For recurring events only — see Task.upcomingReminders. */
  upcomingReminders: string[]
  /** Set by the push worker once it has sent a one-time (non-recurring) reminder. */
  reminderPushed: boolean
  createdAt: number
  updatedAt: number
}

export type HabitType = "check" | "amount"
export type HabitScheduleMode = "daily" | "weekdays" | "timesPerWeek"

export interface HabitSchedule {
  mode: HabitScheduleMode
  /** 0=Sunday..6=Saturday, only used when mode === "weekdays" */
  days: number[]
  /** Only used when mode === "timesPerWeek" */
  timesPerWeek: number
}

export interface Habit {
  id: string
  name: string
  icon: string
  color: CategoryColor
  type: HabitType
  /** Only meaningful for type "amount" (e.g. "vasos", "min") */
  unit: string
  /** Daily target for type "amount"; ignored for "check" */
  target: number
  schedule: HabitSchedule
  note: string
  archived: boolean
  order: number
  createdAt: number
}

/** One Firestore doc per habit: logged amount per date (yyyy-MM-dd). A
 *  missing key means "not logged" (0), not "logged as zero". */
export interface HabitLog {
  values: Record<string, number>
}

export type AccountType = "banco" | "broker" | "cripto" | "efectivo" | "otro"
export type Liquidity = "liquido" | "invertido" | "no-liquido"

export interface Account {
  id: string
  name: string
  institution: string
  type: AccountType
  liquidity: Liquidity
  currency: string
  /**
   * The displayed balance is never stored directly — it's this baseline plus
   * the net effect of every transaction touching this account. That way
   * editing or deleting a transaction can never desync the balance, and two
   * devices writing at once never clobber each other (see lib/finance.ts).
   */
  balanceBase: number
  /** Same derived pattern as balanceBase, for "invertido" accounts: cost basis, used to compute return. */
  contributedBase: number
  purpose: string
  order: number
  updatedAt: number
}

export type TransactionType = "income" | "expense" | "transfer"

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  /** ISO date (yyyy-MM-dd) */
  date: string
  /** Only for income/expense */
  category: string | null
  /** Only for income/expense */
  accountId: string | null
  /** Only for transfers */
  fromAccountId: string | null
  /** Only for transfers */
  toAccountId: string | null
  recurring: boolean
  notes: string
  /** Set when this income was logged as a collection against a PendingReceivable. */
  pendingReceivableId: string | null
  createdAt: number
}

export type ReceivableStatus = "pendiente" | "parcial" | "cobrado" | "retrasado" | "reclamado"

/**
 * Money owed to you but not yet received (e.g. late club payments). Never
 * counted as liquidity — see totalPending() in lib/finance.ts — because it
 * isn't money you can actually spend yet.
 */
export interface PendingReceivable {
  id: string
  concept: string
  agreedAmount: number
  collectedAmount: number
  period: string
  expectedDate: string | null
  actualDate: string | null
  status: ReceivableStatus
  notes: string
  order: number
  createdAt: number
}

export type MovementPattern =
  | "sentadilla"
  | "bisagra_cadera"
  | "empuje_horizontal"
  | "empuje_vertical"
  | "traccion_horizontal"
  | "traccion_vertical"
  | "aislamiento"
  | "core"
  | "acarreo"
  | "pliometrico"
  | "movilidad"
  | "cardio"

export type MuscleGroup = "pecho" | "espalda" | "piernas" | "hombros" | "core" | "brazos" | "cardio"

export interface ExerciseCatalogItem {
  id: string
  name: string
  pattern: MovementPattern
  muscleGroups: MuscleGroup[]
  equipment: string[]
}

export interface RoutineExercise {
  id: string
  name: string
  pattern: MovementPattern
  sets: number
  /** Free text target, e.g. "8-12" or "AMRAP" */
  targetReps: string
  targetRpe: number | null
  restSeconds: number
  notes: string
}

export interface RoutineDay {
  id: string
  name: string
  focus: string
  warmup: string
  coolDown: string
  exercises: RoutineExercise[]
}

export interface Routine {
  name: string
  days: RoutineDay[]
  /** schedule[0..6] = Sunday..Saturday -> ids of RoutineDay done that weekday (0+ per day) */
  schedule: string[][]
  updatedAt: number
}

export interface LoggedSet {
  reps: number | null
  weight: number | null
  rpe: number | null
}

export interface WorkoutExerciseLog {
  exerciseName: string
  pattern: MovementPattern
  sets: LoggedSet[]
}

export interface Workout {
  id: string
  /** ISO date (yyyy-MM-dd) */
  date: string
  dayId: string | null
  dayName: string
  focus: string
  /** true when logged without following a planned routine day */
  manual: boolean
  durationMin: number | null
  volume: number
  setCount: number
  sessionRpe: number | null
  exercises: WorkoutExerciseLog[]
  createdAt: number
}

export type ThemePreference = "light" | "dark" | "system"

export interface UserProfile {
  displayName: string
  theme: ThemePreference
  weekStartsOn: 0 | 1
  timeFormat: "12h" | "24h"
  onboarded: boolean
  notificationsEnabled: boolean
  /** Optional module ids hidden from navigation (see lib/moduleAccent.ts for ids). Empty = everything shown. */
  disabledModules: string[]
  /** Monthly budget per expense category (see lib/finance.ts DEFAULT_EXPENSE_CATEGORIES). Missing/0 = no budget set. */
  budgets: Record<string, number>
  createdAt: number
}

export interface WeeklyReview {
  id: string
  weekStart: string
  wins: string
  improvements: string
  nextPriorities: string
  completedAt: number | null
}

export type Sex = "m" | "f"
export type ActivityLevel = "sedentario" | "ligero" | "moderado" | "alto" | "muy_alto"
export type NutritionGoal = "deficit" | "superavit" | "mantenimiento" | "rendimiento"
export type MealType = "desayuno" | "media_manana" | "comida" | "merienda" | "cena" | "otro"

export interface NutritionProfile {
  weightKg: number
  heightCm: number
  age: number
  sex: Sex
  activityLevel: ActivityLevel
  goal: NutritionGoal
  updatedAt: number
}

export interface Macros {
  protein: number
  carbs: number
  fat: number
}

export interface FoodDiaryEntry {
  id: string
  /** ISO date (yyyy-MM-dd) */
  date: string
  mealType: MealType
  foodName: string
  /** Grams this entry represents, if known — purely informational, kcal/macros are stored as-entered. */
  quantityGrams: number | null
  kcal: number
  macros: Macros
  notes: string
  createdAt: number
}

/** A saved food the user can log again in one tap, with its usual kcal/macros. */
export interface FoodFavorite {
  id: string
  foodName: string
  quantityGrams: number | null
  kcal: number
  macros: Macros
}

export type GoalScale = "year" | "quarter" | "month" | "week"
export type GoalStatus = "active" | "done" | "abandoned"
export type GoalProgressType = "manual" | "linkedHabit"

export interface Goal {
  id: string
  title: string
  description: string
  area: string
  scale: GoalScale
  /** ISO date (yyyy-MM-dd), null = no fixed deadline */
  targetDate: string | null
  status: GoalStatus
  progressType: GoalProgressType
  /** 0-100, used and edited directly when progressType === "manual" */
  manualProgress: number
  /** When progressType === "linkedHabit": progress is derived from that habit's completion rate */
  linkedHabitId: string | null
  order: number
  createdAt: number
  completedAt: number | null
}

// --- Study (oposición) ------------------------------------------------------
// Field names here stay in Spanish on purpose: `bloque`, `parte`, `tema`,
// `prio`... are the official taxonomy from the exam announcement (Mapa
// Maestro), and translating them would risk subtly drifting from that source.

export type Parte = "general" | "especifica"
export type BloqueId = "G-I" | "G-II" | "E-I" | "E-II" | "E-III" | "E-IV" | "E-V"

export interface Bloque {
  id: BloqueId
  parte: Parte
  nombre: string
}

/** Official topic from Anexo I (id is unique: G01-G26 / E01-E75; `num` is the official numbering, which repeats). */
export interface Tema {
  id: string
  bloque: BloqueId
  parte: Parte
  num: string
  titulo: string
  /** Which exercise(s) this is examined in, per block (official). */
  ej: string
  /** 1 = core ... 4 = complementary (my own analysis, not official). */
  prio: 1 | 2 | 3 | 4
  why: string
  deps: string[]
}

export type StudyFeeling = "facil" | "normal" | "dificil"
export type StudyTaskKind = "estudio" | "repaso" | "test"

export interface TemaProgress {
  studied: boolean
  firstStudied: string | null
  lastStudied: string | null
  minutes: number
  /** Spaced-repetition step (0 = none done yet). */
  step: number
  /** Next review date (yyyy-MM-dd), null until first studied. */
  due: string | null
  reviewsDone: number
  /** Accumulated perceived difficulty (0 easy ... 1 hard). */
  difficulty: number
  lastFeelings: StudyFeeling[]
}

export interface StudySession {
  id: string
  date: string
  kind: StudyTaskKind
  temaId: string
  minutes: number
  feeling: StudyFeeling | null
  createdAt: number
}

export interface TestResult {
  id: string
  date: string
  temaId: string
  total: number
  correct: number
  wrong: number
  blank: number
  createdAt: number
}

// --- Second Brain (notes) ---------------------------------------------------

export type NoteType = "nota" | "idea" | "decision" | "referencia" | "otro"

export interface Note {
  id: string
  title: string
  body: string
  tags: string[]
  type: NoteType
  pinned: boolean
  archived: boolean
  createdAt: number
  updatedAt: number
}

// --- Wellness -----------------------------------------------------------
// Deliberately narrow: sleep, energy and mood are the dimensions no other
// module already tracks. Physical activity lives in Strength, food/water in
// Nutrition, and "did I do my self-care routine" fits Habits — duplicating
// those here would just split one truth across two places.

export interface WellnessEntry {
  id: string
  /** ISO date (yyyy-MM-dd); one entry per date, id === date */
  date: string
  sleepHours: number | null
  /** 1 (muy bajo) .. 5 (muy alto) */
  energy: number | null
  /** 1 (muy mal) .. 5 (muy bien) */
  mood: number | null
  notes: string
  createdAt: number
  updatedAt: number
}
