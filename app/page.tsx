import { redirect } from "next/navigation"
import { getSession } from "@/lib/supabase"
import AuthForm from "@/components/AuthForm"

export default async function Home() {
  const session = await getSession()

  // Si ya hay sesión activa, redirigir al dashboard
  if (session) {
    redirect("/dashboard")
  }

  // Si no hay sesión, mostrar formulario de autenticación
  return <AuthForm />
}
