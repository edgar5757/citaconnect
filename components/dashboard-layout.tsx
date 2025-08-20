"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Loader2,
  LogOut,
  Search,
  Bell,
  Home,
  Workflow,
  BarChart3,
  Settings,
  Users,
  Database,
  ArrowRight,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"
import AnimatedBackground from "./AnimatedBackground"

// Defines the structure for an activity log entry.
interface ActivityLog {
  id: number
  user_id: string
  email: string
  action: string
  created_at: string
}

// Navigation links for the sidebar.
const navigation = [
  { name: "Overview", href: "/", icon: Home },
  { name: "Workflows", href: "/workflows", icon: Workflow },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Templates", href: "/templates", icon: Database },
  { name: "Team", href: "/team", icon: Users },
  { name: "Settings", href: "/settings", icon: Settings },
]

// The Dashboard Layout component, which provides the overall structure.
// It receives children, user data, and a logout handler as props.
interface DashboardLayoutProps {
  children: React.ReactNode
  user: any
  handleLogout: () => void
}

function DashboardLayout({ children, user, handleLogout }: DashboardLayoutProps) {
  const pathname = usePathname()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex flex-col items-center p-4 relative overflow-hidden">
      <AnimatedBackground />
      <div className="w-full max-w-7xl relative z-10 flex flex-col md:flex-row rounded-xl overflow-hidden">
        {/* Sidebar */}
        <aside className="w-full md:w-60 bg-slate-800/50 border-r border-slate-700 backdrop-blur-sm h-auto md:h-[calc(100vh-2rem)] rounded-t-xl md:rounded-l-xl md:rounded-t-none p-4">
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              placeholder="Search anything..."
              className="pl-10 bg-slate-700/50 border-slate-600 text-sm text-white placeholder:text-slate-400"
            />
            <Button
              size="icon"
              variant="ghost"
              className="absolute right-1 top-1/2 transform -translate-y-1/2 w-6 h-6 hover:bg-slate-600 text-slate-400 hover:text-white"
            >
              <ArrowRight className="w-3 h-3" />
            </Button>
          </div>
          <nav className="space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center w-full justify-start px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-purple-600/30 text-purple-300 hover:bg-purple-600/50"
                      : "text-slate-300 hover:bg-slate-700/50 hover:text-white"
                  }`}
                >
                  <item.icon className="w-4 h-4 mr-3" />
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 bg-slate-800/50 p-6 md:p-8 rounded-b-xl md:rounded-r-xl md:rounded-b-none animate-in fade-in duration-700">
          <header className="h-16 border-b border-slate-700 mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-200">Dashboard</span>
              <span className="mx-1 text-slate-400">/</span>
              <span className="capitalize text-slate-400">{pathname === "/" ? "Overview" : pathname.slice(1)}</span>
            </div>

            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="relative text-slate-300 hover:bg-slate-700/50 hover:text-white"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-slate-300 hover:bg-slate-700/50">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src="/placeholder.svg?height=32&width=32" />
                      <AvatarFallback className="bg-purple-600 text-white">
                        {user ? user.email.slice(0, 2).toUpperCase() : "AE"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-slate-800 border-slate-700 text-slate-200">
                  <DropdownMenuLabel className="text-slate-300">{user?.email}</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-700" />
                  <DropdownMenuItem className="hover:bg-slate-700/50">Profile</DropdownMenuItem>
                  <DropdownMenuItem className="hover:bg-slate-700/50">Settings</DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-slate-700" />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-red-400 hover:bg-red-400/10 hover:text-red-300"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Cerrar Sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          {children}
        </main>
      </div>
    </div>
  )
}

// Component that displays the main content of the dashboard.
function DashboardContent({ user, activityLog }: { user: any; activityLog: ActivityLog[] }) {
  return (
    <Card className="w-full bg-slate-800/50 border-slate-700 backdrop-blur-sm relative z-10 animate-in fade-in duration-700">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold text-white">Bienvenido a tu Dashboard</CardTitle>
        {user && <CardDescription className="text-slate-300">{user.email}</CardDescription>}
      </CardHeader>
      <CardContent>
        <h3 className="text-xl font-semibold text-white mb-4">Tu Actividad Reciente</h3>
        {activityLog.length > 0 ? (
          <div className="space-y-4">
            {activityLog.map((log) => (
              <div key={log.id} className="bg-slate-700/50 p-4 rounded-lg border border-slate-600 shadow-lg">
                <p className="text-slate-200">
                  <span className="font-medium">Acción:</span> {log.action}
                </p>
                <p className="text-sm text-slate-400">
                  <span className="font-medium">Fecha:</span> {new Date(log.created_at).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <Alert className="border-slate-600 bg-slate-700/50 text-slate-300">
            <AlertDescription>Aún no tienes actividad registrada.</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}

export { DashboardLayout }

// The main, default-exported page component that manages state and data fetching.
export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [activityLog, setActivityLog] = useState<ActivityLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    // Defines an asynchronous function to fetch user data and activity logs.
    const fetchData = async () => {
      try {
        // Fetches the current authenticated user session.
        const {
          data: { user },
        } = await supabase.auth.getUser()

        // If no user is found, redirect to the sign-in page.
        if (!user) {
          router.push("/auth")
          return
        }

        setUser(user)

        // Fetches activity log data specifically for the logged-in user.
        // The query filters the 'activity_log' table where the 'user_id' matches the current user's ID.
        const { data, error } = await supabase.from("activity_log").select("*").eq("user_id", user.id) // Filters by the authenticated user's ID.

        if (error) {
          console.error("Error fetching activity log:", error)
          setError("No se pudo cargar el historial de actividad.")
          return
        }

        setActivityLog(data || [])
      } catch (err) {
        console.error("An unexpected error occurred:", err)
        setError("Ocurrió un error inesperado al cargar el dashboard.")
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [router]) // The effect runs whenever the router object changes.

  const handleLogout = async () => {
    setIsLoading(true)
    setError(null)
    try {
      // Signs out the user from Supabase.
      const { error } = await supabase.auth.signOut()

      if (error) {
        setError(error.message)
      } else {
        // Redirects to the sign-in page after a successful sign-out.
        router.push("/auth")
        router.refresh()
      }
    } catch (err) {
      setError("Ocurrió un error inesperado al cerrar la sesión.")
    } finally {
      setIsLoading(false)
    }
  }

  // Displays a loading spinner while data is being fetched.
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Loader2 className="h-10 w-10 text-purple-600 animate-spin" />
      </div>
    )
  }

  // Displays an error message if data fetching fails.
  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    )
  }

  // The main dashboard UI, which is rendered after the data is successfully fetched.
  return (
    <DashboardLayout user={user} handleLogout={handleLogout}>
      <DashboardContent user={user} activityLog={activityLog} />
    </DashboardLayout>
  )
}
