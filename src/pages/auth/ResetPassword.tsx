import { useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { AuthLayout } from "./AuthLayout"
import { Input, Label } from "../../components/ui/Input"
import { Button } from "../../components/ui/Button"
import { useAuth } from "../../lib/auth"
import { authErrorMessage } from "../../lib/authErrors"

export function ResetPassword() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState("")
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      await resetPassword(email)
      setSent(true)
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Recuperar contraseña" subtitle="Te enviaremos un enlace a tu correo">
      {sent ? (
        <div className="flex flex-col gap-4 text-center">
          <p className="text-sm text-text">Revisa tu bandeja de entrada para continuar.</p>
          <Link to="/login" className="text-sm font-medium text-accent hover:text-accent-hover">
            Volver a iniciar sesión
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <Label htmlFor="email">Correo</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" variant="primary" disabled={loading} className="w-full">
            {loading ? "Enviando..." : "Enviar enlace"}
          </Button>
          <Link to="/login" className="text-center text-sm text-text-muted hover:text-accent">
            Volver a iniciar sesión
          </Link>
        </form>
      )}
    </AuthLayout>
  )
}
