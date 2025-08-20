import { redirect } from "next/navigation"
import { getSession, supabase } from "@/lib/supabase"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Phone, Users, MessageSquare, TrendingUp, LogOut } from "lucide-react"
import Image from "next/image"
import AnimatedBackground from "@/components/AnimatedBackground"

// Tipos para los datos
interface Contact {
  id: string
  telefono: string
  nombre: string
  enviado: boolean
  respuesta: boolean
  created_at?: string
}

async function signOut() {
  "use server"
  await supabase.auth.signOut()
  redirect("/")
}

export default async function Dashboard() {
  const session = await getSession()

  // Si no hay sesión, redirigir al login
  if (!session) {
    redirect("/")
  }

  console.log("[v0] User authenticated:", !!session.user)
  console.log("[v0] User ID:", session.user?.id)
  console.log("[v0] User email:", session.user?.email)

  let contacts: Contact[] = []
  let hasTableError = false

  try {
    console.log("[v0] Attempting to fetch recordatorios from Supabase")
    console.log("[v0] Filtering recordatorios for user ID:", session.user.id)

    const { data, error } = await supabase
      .from("recordatorios")
      .select("telefono, nombre, enviado, respuesta, ID")
      .eq("ID", session.user.id)

    console.log("[v0] Raw data from Supabase:", data)
    console.log("[v0] Error from Supabase:", error)

    if (error) {
      console.log("[v0] Error fetching recordatorios:", error.message)
      hasTableError = true
      contacts = []
    } else if (!data || data.length === 0) {
      console.log("[v0] No recordatorios found for this user")
      contacts = []
    } else {
      console.log("[v0] Successfully fetched recordatorios for user:", data?.length || 0)
      contacts =
        data?.map((item, index) => ({
          id: item.telefono || index.toString(),
          telefono: item.telefono,
          nombre: item.nombre,
          enviado: item.enviado,
          respuesta: item.respuesta,
        })) || []
    }
  } catch (err) {
    console.log("[v0] Error connecting to database:", err)
    hasTableError = true
    contacts = []
  }

  const totalContacts = contacts.length
  const sentCount = contacts.filter((c) => c.enviado).length
  const respondedCount = contacts.filter((c) => c.respuesta).length
  const confirmedCount = respondedCount // Confirmado = Respondió
  const responseRate = sentCount > 0 ? ((respondedCount / sentCount) * 100).toFixed(1) : "0"
  const confirmationRate = sentCount > 0 ? ((confirmedCount / sentCount) * 100).toFixed(1) : "0"

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      <AnimatedBackground />

      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 relative z-10 animate-in slide-in-from-top-4 duration-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Image
                src="/logo-citaconnect.png"
                alt="CitaConnect"
                width={150}
                height={40}
                className="h-8 w-auto transition-transform duration-300 hover:scale-105"
              />
              <h1 className="text-xl font-semibold text-white">Dashboard - Gestión de Recordatorios</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-slate-300">{session.user.email}</span>
              <form action={signOut}>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent transition-all duration-300 hover:scale-105"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Cerrar Sesión
                </Button>
              </form>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {hasTableError && (
          <Card className="bg-yellow-900/20 border-yellow-600 mb-6 animate-in slide-in-from-left-4 duration-500">
            <CardHeader>
              <CardTitle className="text-yellow-400 flex items-center">
                <MessageSquare className="h-5 w-5 mr-2" />
                Problema de conexión con la base de datos
              </CardTitle>
              <CardDescription className="text-yellow-200">
                No se pudieron cargar los recordatorios para tu cuenta. Verifica que tengas recordatorios asociados a tu
                usuario o que las políticas RLS estén configuradas correctamente.
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card className="bg-slate-800/50 border-slate-700 transition-all duration-300 hover:bg-slate-800/70 hover:scale-105 animate-in slide-in-from-bottom-4 duration-700 delay-100">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-200">Total Clientes</CardTitle>
              <Users className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{totalContacts}</div>
              <p className="text-xs text-slate-400">Clientes registrados</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 transition-all duration-300 hover:bg-slate-800/70 hover:scale-105 animate-in slide-in-from-bottom-4 duration-700 delay-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-200">Recordatorios Enviados</CardTitle>
              <MessageSquare className="h-4 w-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{sentCount}</div>
              <p className="text-xs text-slate-400">Mensajes enviados</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 transition-all duration-300 hover:bg-slate-800/70 hover:scale-105 animate-in slide-in-from-bottom-4 duration-700 delay-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-200">Respuestas</CardTitle>
              <Phone className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{respondedCount}</div>
              <p className="text-xs text-slate-400">Clientes que respondieron</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 transition-all duration-300 hover:bg-slate-800/70 hover:scale-105 animate-in slide-in-from-bottom-4 duration-700 delay-400">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-200">Citas Confirmadas</CardTitle>
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{confirmedCount}</div>
              <p className="text-xs text-slate-400">Citas confirmadas</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 transition-all duration-300 hover:bg-slate-800/70 hover:scale-105 animate-in slide-in-from-bottom-4 duration-700 delay-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-200">Tasa Confirmación</CardTitle>
              <TrendingUp className="h-4 w-4 text-yellow-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{confirmationRate}%</div>
              <p className="text-xs text-slate-400">% de confirmación</p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-slate-800/50 border-slate-700 transition-all duration-300 hover:bg-slate-800/70 animate-in slide-in-from-bottom-4 duration-700 delay-600">
          <CardHeader>
            <CardTitle className="text-white">Gestión de Recordatorios</CardTitle>
            <CardDescription className="text-slate-400">
              Control de recordatorios automáticos para barberías, centros de estética y salones de uñas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-slate-700">
                  <TableHead className="text-slate-300">Teléfono</TableHead>
                  <TableHead className="text-slate-300">Cliente</TableHead>
                  <TableHead className="text-slate-300">Enviado</TableHead>
                  <TableHead className="text-slate-300">Respondido</TableHead>
                  <TableHead className="text-slate-300">Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contacts.map((contact, index) => (
                  <TableRow
                    key={contact.id}
                    className="border-slate-700 transition-colors duration-200 hover:bg-slate-700/30"
                    style={{ animationDelay: `${800 + index * 100}ms` }}
                  >
                    <TableCell className="text-slate-200 font-mono text-sm">{contact.telefono}</TableCell>
                    <TableCell className="text-slate-200 font-medium">{contact.nombre}</TableCell>
                    <TableCell>
                      <Badge
                        variant={contact.enviado ? "default" : "secondary"}
                        className={`transition-all duration-200 ${contact.enviado ? "bg-blue-600 hover:bg-blue-700" : "bg-slate-600"}`}
                      >
                        {contact.enviado ? "Sí" : "No"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={contact.respuesta ? "default" : "secondary"}
                        className={`transition-all duration-200 ${contact.respuesta ? "bg-green-600 hover:bg-green-700" : "bg-slate-600"}`}
                      >
                        {contact.respuesta ? "Sí" : "No"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={contact.respuesta ? "default" : "secondary"}
                        className={`transition-all duration-200 ${contact.respuesta ? "bg-emerald-600 hover:bg-emerald-700" : "bg-orange-600"}`}
                      >
                        {contact.respuesta ? "Confirmado" : "Pendiente"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {contacts.length === 0 && !hasTableError && (
              <div className="text-center py-8 animate-in fade-in-0 duration-500 delay-1000">
                <p className="text-slate-400">No tienes recordatorios registrados aún</p>
                <p className="text-slate-500 text-sm mt-2">
                  Los recordatorios aparecerán aquí cuando se asocien a tu cuenta
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
