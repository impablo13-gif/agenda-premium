import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "../../lib/auth"
import { useProfile } from "../../hooks/useProfile"

export function ProtectedRoute() {
  const { user, loading } = useAuth()
  const { profile, loading: profileLoading } = useProfile()

  if (loading || (user && profileLoading)) {
    return (
      <div className="flex h-dvh items-center justify-center bg-bg">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-accent" />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  if (profile && !profile.onboarded) return <Navigate to="/bienvenida" replace />

  return <Outlet />
}
