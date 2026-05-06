import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { Loader2, Wrench } from 'lucide-react'

interface ProtectedRouteProps {
  role?: 'customer' | 'workshop_owner' | 'mechanic' | 'admin'
}

export function ProtectedRoute({ role }: ProtectedRouteProps) {
  const { user, isLoading } = useAuthStore()

  if (isLoading) {
    return (
      <div className="min-h-screen animated-gradient flex flex-col items-center justify-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-xl shadow-brand-700/40">
          <Wrench className="w-7 h-7 text-white" />
        </div>
        <Loader2 className="w-6 h-6 text-brand-400 animate-spin" />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  if (role && user.role !== role) {
    // Redirect to correct area based on actual role
    if (user.role === 'workshop_owner' || user.role === 'mechanic') {
      return <Navigate to="/dashboard" replace />
    }
    return <Navigate to="/app" replace />
  }

  return <Outlet />
}
