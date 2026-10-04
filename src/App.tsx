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
import { Today } from "./pages/Today"
import { Week } from "./pages/Week"
import { Month } from "./pages/Month"
import { Tasks } from "./pages/Tasks"
import { WeeklyReview } from "./pages/WeeklyReview"
import { Settings } from "./pages/Settings"

function ThemeApplier() {
  const { profile } = useProfile()
  useApplyTheme(profile?.theme)
  return null
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeApplier />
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
            <Route path="/revision-semanal" element={<WeeklyReview />} />
            <Route path="/ajustes" element={<Settings />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/hoy" replace />} />
        <Route path="*" element={<Navigate to="/hoy" replace />} />
      </Routes>
    </AuthProvider>
  )
}
