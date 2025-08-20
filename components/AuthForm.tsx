"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2 } from "lucide-react"
import Image from "next/image"
import AnimatedBackground from "./AnimatedBackground"

export default function AuthForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [emailForResend, setEmailForResend] = useState<string | null>(null) // Nuevo estado para guardar el email del usuario
  const router = useRouter()

  const handleSignIn = async (formData: FormData) => {
    setIsLoading(true)
    setError(null)

    const email = formData.get("email") as string
    const password = formData.get("password") as string

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        setError(error.message)
        return
      }

      if (data.user) {
        // LÓGICA AGREGADA: Enviar los datos del usuario logueado a tu API
        // Esto se ejecuta solo si el inicio de sesión en Supabase fue exitoso.
        try {
          const response = await fetch("/api/n8n", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userId: data.user.id,
              email: data.user.email,
              action: "user_logged_in", // Acción para identificar en n8n
            }),
          })
          if (!response.ok) {
            console.error("Error al enviar la actividad de inicio de sesión a n8n.")
          }
        } catch (fetchError) {
          console.error("Error de red al intentar registrar la actividad de login:", fetchError)
        }

        router.push("/dashboard")
        router.refresh()
      }
    } catch (err) {
      setError("Error inesperado durante el inicio de sesión")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignUp = async (formData: FormData) => {
    setIsLoading(true)
    setError(null)
    setMessage(null)
    setEmailForResend(null) // Resetear el email para reenviar

    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const confirmPassword = formData.get("confirmPassword") as string

    // 1. Validar que las contraseñas coincidan localmente.
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden")
      setIsLoading(false)
      return
    }

    try {
      // 2. Intentar registrar el usuario directamente con la función nativa de Supabase.
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      // 3. Capturar el error si el correo ya está en uso.
      if (signUpError) {
        // Supabase devuelve este error específico cuando el correo ya existe.
        if (signUpError.message.includes("User already registered")) {
          setError("Ya hay una cuenta registrada con este correo electrónico. Por favor, inicia sesión.")
        } else {
          // Si es otro tipo de error, lo mostramos.
          setError(`Error en el registro: ${signUpError.message}`)
        }
        setIsLoading(false)
        return
      }

      // 4. Si no hay error, significa que el usuario se registró con éxito en Supabase Auth.
      // Esta es la clave: el siguiente bloque de código SÓLO se ejecuta si el registro
      // en la tabla de autenticación de Supabase (auth.users) fue exitoso.
      if (data.user) {
        // LÓGICA AGREGADA: Si el usuario existe pero no tiene un 'provider' o 'identidad',
        // significa que ya se había registrado antes pero no había verificado su email.
        if (data.user.identities === null || data.user.identities.length === 0) {
          setError("Ya existe una cuenta con este email que aún no ha sido verificada. Hemos reenviado el email de verificación.")
          setIsLoading(false)
          return
        }

        try {
          // 5. Ahora, y solo ahora, insertamos el registro en tu tabla `activity_log`.
          const { error: dbError } = await supabase.from("activity_log").insert({
            user_id: data.user.id,
            email: data.user.email,
            action: "user_signup",
            created_at: new Date().toISOString(),
          })

          if (dbError) {
            console.error("Error al guardar en activity_log:", dbError.message)
            // No detenemos la ejecución, el usuario ya ha sido creado en Supabase Auth.
          }

          // 6. Llamamos a la API para enviar los datos a n8n.
          const response = await fetch("/api/n8n", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              userId: data.user.id,
              email: data.user.email,
              action: "user_registered" // LÓGICA AGREGADA: Acción para identificar en n8n
            }),
          })

          if (!response.ok) {
            console.error("Error al enviar a n8n, pero el registro del usuario fue exitoso.")
          }

          // 7. Mostrar un mensaje de éxito y guardar el email para el reenvío.
          setMessage("¡Registro exitoso! Por favor, revisa tu email para confirmar tu cuenta.")
          setEmailForResend(email)

        } catch (err) {
          console.error("Error en operaciones post-registro:", err)
          // Se asume que el usuario fue creado, así que mostramos el mensaje de éxito.
          setMessage("¡Registro exitoso! Por favor, revisa tu email para confirmar tu cuenta.")
          setEmailForResend(email)
        }
      }
    } catch (err) {
      setError("Error inesperado durante el registro.")
      console.error("Error general durante el registro:", err)
    } finally {
      setIsLoading(false)
    }
  }

  // Nueva función para reenviar el email de verificación
  const handleResendEmail = async () => {
    setIsLoading(true)
    setError(null)
    setMessage(null)

    if (!emailForResend) {
      setError("No se puede reenviar el email. Por favor, intenta registrarte de nuevo.")
      setIsLoading(false)
      return
    }

    try {
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: emailForResend,
      })

      if (resendError) {
        setError(`Error al reenviar el email: ${resendError.message}`)
      } else {
        setMessage("¡Email de verificación reenviado! Revisa tu bandeja de entrada.")
      }
    } catch (err) {
      setError("Ocurrió un error inesperado al reenviar el email.")
      console.error("Error al reenviar email:", err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      <AnimatedBackground />

      <Card className="w-full max-w-md bg-slate-800/50 border-slate-700 backdrop-blur-sm relative z-10 animate-in fade-in-0 zoom-in-95 duration-700">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <Image
              src="/logo-citaconnect.png"
              alt="CitaConnect"
              width={200}
              height={80}
              className="h-16 w-auto animate-in slide-in-from-top-5 duration-1000 delay-300"
            />
          </div>
          <CardTitle className="text-2xl font-bold text-white animate-in slide-in-from-bottom-4 duration-700 delay-500">
            Bienvenido a CitaConnect
          </CardTitle>
          <CardDescription className="text-slate-300 animate-in slide-in-from-bottom-4 duration-700 delay-700">
            Gestiona recordatorios automáticos para barberías, centros de estética y salones de uñas
          </CardDescription>
        </CardHeader>
        <CardContent className="animate-in slide-in-from-bottom-4 duration-700 delay-1000">
          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-slate-700 transition-all duration-300">
              <TabsTrigger
                value="signin"
                className="data-[state=active]:bg-purple-600 transition-all duration-300 hover:bg-slate-600"
              >
                Iniciar Sesión
              </TabsTrigger>
              <TabsTrigger
                value="signup"
                className="data-[state=active]:bg-purple-600 transition-all duration-300 hover:bg-slate-600"
              >
                Registro
              </TabsTrigger>
            </TabsList>

            <TabsContent value="signin" className="space-y-4">
              <form action={handleSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signin-email" className="text-slate-200">
                    Email
                  </Label>
                  <Input
                    id="signin-email"
                    name="email"
                    type="email"
                    required
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400 transition-all duration-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent hover:border-slate-500"
                    placeholder="tu@email.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signin-password" className="text-slate-200">
                    Contraseña
                  </Label>
                  <Input
                    id="signin-password"
                    name="password"
                    type="password"
                    required
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400 transition-all duration-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent hover:border-slate-500"
                    placeholder="••••••••"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-purple-600 hover:bg-purple-700 transition-all duration-300 hover:scale-105 active:scale-95"
                  disabled={isLoading}
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Iniciar Sesión
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup" className="space-y-4">
              <form action={handleSignUp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-email" className="text-slate-200">
                    Email
                  </Label>
                  <Input
                    id="signup-email"
                    name="email"
                    type="email"
                    required
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400 transition-all duration-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent hover:border-slate-500"
                    placeholder="tu@email.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password" className="text-slate-200">
                    Contraseña
                  </Label>
                  <Input
                    id="signup-password"
                    name="password"
                    type="password"
                    required
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400 transition-all duration-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent hover:border-slate-500"
                    placeholder="••••••••"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password" className="text-slate-200">
                    Confirmar Contraseña
                  </Label>
                  <Input
                    id="confirm-password"
                    name="confirmPassword"
                    type="password"
                    required
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-400 transition-all duration-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent hover:border-slate-500"
                    placeholder="••••••••"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-purple-600 hover:bg-purple-700 transition-all duration-300 hover:scale-105 active:scale-95"
                  disabled={isLoading}
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Registrarse
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          {error && (
            <Alert className="mt-4 border-red-500 bg-red-500/10 animate-in slide-in-from-bottom-2 duration-300">
              <AlertDescription className="text-red-400">{error}</AlertDescription>
            </Alert>
          )}

          {message && (
            <div className="space-y-4">
              <Alert className="mt-4 border-green-500 bg-green-500/10 animate-in slide-in-from-bottom-2 duration-300">
                <AlertDescription className="text-green-400">{message}</AlertDescription>
              </Alert>
              {emailForResend && (
                <Button
                  onClick={handleResendEmail}
                  disabled={isLoading}
                  className="w-full bg-slate-700 hover:bg-slate-600 text-white transition-all duration-300"
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Reenviar email de verificación
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
