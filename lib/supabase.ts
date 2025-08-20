import { createClient } from "@supabase/supabase-js"

// Configuración de Supabase con tus credenciales
export const supabaseUrl = "https://pzrdfvugrhovwlebdgcq.supabase.co"
export const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB6cmRmdnVncmhvdndsZWJkZ2NxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUzMjk2MjMsImV4cCI6MjA3MDkwNTYyM30.1SnBl39mM0mS45mnhniaoxpKNR7lzUhKpnYhxdHbXpM"

// Cliente único de Supabase
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
})

// Función helper para obtener la sesión
export const getSession = async () => {
  const {
    data: { session },
  } = await supabase.auth.getSession()
  return session
}

// Función helper para obtener el usuario
export const getUser = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}
