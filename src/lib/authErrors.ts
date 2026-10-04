export function authErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code ?? ""
  switch (code) {
    case "auth/invalid-email":
      return "El correo no es válido."
    case "auth/email-already-in-use":
      return "Ya existe una cuenta con este correo."
    case "auth/weak-password":
      return "La contraseña debe tener al menos 6 caracteres."
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Correo o contraseña incorrectos."
    case "auth/too-many-requests":
      return "Demasiados intentos. Prueba de nuevo en unos minutos."
    case "auth/network-request-failed":
      return "No hay conexión. Comprueba tu red e inténtalo de nuevo."
    default:
      return "Ha ocurrido un error. Inténtalo de nuevo."
  }
}
