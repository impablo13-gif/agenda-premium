import { lazy, Suspense } from "react"
import { Navigate, Route, Routes } from "react-router-dom"
import { AuthProvider } from "./lib/auth"
import { useProfile } from "./hooks/useProfile"
import { useApplyTheme } from "./hooks/useApplyTheme"
import { ProtectedRoute } from "./components/layout/ProtectedRoute"
import { RequireAuth } from "./components/layout/RequireAuth"
import { AppShell } from "./components/layout/AppShell"
import { Login } from "./pages/auth/Login"
import { Signup } from "./pages/auth/Signup"
import { ResetPassword } from "./pages/auth/ResetPassword"
import { Onboarding } from "./pages/Onboarding"

const Today = lazy(() => import("./pages/Today").then((m) => ({ default: m.Today })))
const Week = lazy(() => import("./pages/Week").then((m) => ({ default: m.Week })))
const Month = lazy(() => import("./pages/Month").then((m) => ({ default: m.Month })))
const Tasks = lazy(() => import("./pages/Tasks").then((m) => ({ default: m.Tasks })))
const Habits = lazy(() => import("./pages/Habits").then((m) => ({ default: m.Habits })))
const Finance = lazy(() => import("./pages/Finance").then((m) => ({ default: m.Finance })))
const Strength = lazy(() => import("./pages/Strength").then((m) => ({ default: m.Strength })))
const Nutrition = lazy(() => import("./pages/Nutrition").then((m) => ({ default: m.Nutrition })))
const Goals = lazy(() => import("./pages/Goals").then((m) => ({ default: m.Goals })))
const Study = lazy(() => import("./pages/Study").then((m) => ({ default: m.Study })))
const Notes = lazy(() => import("./pages/Notes").then((m) => ({ default: m.Notes })))
const Insights = lazy(() => import("./pages/Insights").then((m) => ({ default: m.Insights })))
const Wellness = lazy(() => import("./pages/Wellness").then((m) => ({ default: m.Wellness })))
const More = lazy(() => import("./pages/More").then((m) => ({ default: m.More })))
const WeeklyReview = lazy(() => import("./pages/WeeklyReview").then((m) => ({ default: m.WeeklyReview })))
const Assistant = lazy(() => import("./pages/Assistant").then((m) => ({ default: m.Assistant })))
const Settings = lazy(() => import("./pages/Settings").then((m) => ({ default: m.Settings })))

function ThemeApplier() {
  const { profile } = useProfile()
  useApplyTheme(profile?.theme)
  return null
}

function PageFallback() {
  return (
    <div className="flex h-dvh items-center justify-center bg-bg">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-accent" />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeApplier />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Signup />} />
          <Route path="/recuperar" element={<ResetPassword />} />

          <Route element={<RequireAuth />}>
            <Route path="/bienvenida" element={<Onboarding />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/hoy" element={<Today />} />
              <Route path="/semana" element={<Week />} />
              <Route path="/mes" element={<Month />} />
              <Route path="/tareas" element={<Tasks />} />
              <Route path="/habitos" element={<Habits />} />
              <Route path="/finanzas" element={<Finance />} />
              <Route path="/fuerza" element={<Strength />} />
              <Route path="/nutricion" element={<Nutrition />} />
              <Route path="/objetivos" element={<Goals />} />
              <Route path="/estudio" element={<Study />} />
              <Route path="/notas" element={<Notes />} />
              <Route path="/resumen" element={<Insights />} />
              <Route path="/bienestar" element={<Wellness />} />
              <Route path="/mas" element={<More />} />
              <Route path="/asistente" element={<Assistant />} />
              <Route path="/revision-semanal" element={<WeeklyReview />} />
              <Route path="/ajustes" element={<Settings />} />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/hoy" replace />} />
          <Route path="*" element={<Navigate to="/hoy" replace />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  )
}
