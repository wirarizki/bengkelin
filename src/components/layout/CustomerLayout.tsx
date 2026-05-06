import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Outlet } from 'react-router-dom'
import { Home, ClipboardList, Car, User, Bell, LogOut, Wrench, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useNotificationStore } from '@/stores/notificationStore'

const navItems = [
  { to: '/app',           icon: Home,          label: 'Beranda' },
  { to: '/app/orders',    icon: ClipboardList, label: 'Aktivitas' },
  { to: '/app/emergency', icon: Zap,           label: 'Darurat', isEmergency: true },
  { to: '/app/garage',    icon: Car,           label: 'Garasi' },
  { to: '/app/profile',   icon: User,          label: 'Akun' },
]

export function CustomerLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { signOut, user } = useAuthStore()
  const { unreadCount } = useNotificationStore()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen animated-gradient flex flex-col">
      {/* Top Nav */}
      <header className="glass sticky top-0 z-40 px-4 py-3 flex items-center justify-between">
        <Link to="/app" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
            <Wrench className="w-4 h-4 text-white" />
          </div>
          <span className="font-extrabold text-lg gradient-text">Bengkelin</span>
        </Link>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/app/notifications')}
            className="relative w-9 h-9 rounded-xl glass-light flex items-center justify-center text-slate-300 hover:text-white transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Greeting - only show on Home */}
      {user && location.pathname === '/app' && (
        <div className="px-4 pt-4 pb-0">
          <p className="text-slate-400 text-sm">Selamat datang,</p>
          <p className="font-bold text-white">{user.full_name}</p>
        </div>
      )}

      {/* Page content */}
      <main className="flex-1 overflow-auto pb-24">
        <Outlet />
      </main>

      {/* Bottom Nav */}
      <nav className="glass fixed bottom-0 left-0 right-0 z-40 flex items-center border-t border-white/8 px-1 pb-safe">
        {navItems.map(({ to, icon: Icon, label, isEmergency }) => {
          const isActive = to === '/app' ? location.pathname === '/app' : location.pathname.startsWith(to)
          
          if (isEmergency) {
            return (
              <div key={to} className="flex-1 flex justify-center -mt-8">
                <Link
                  to={to}
                  className="flex flex-col items-center gap-1 group"
                >
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-500 to-red-600 p-1 shadow-lg shadow-red-500/30 group-hover:scale-105 transition-transform border-4 border-white">
                    <div className="w-full h-full rounded-full border border-white/20 flex items-center justify-center">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-red-400 mt-0.5">{label}</span>
                </Link>
              </div>
            )
          }

          return (
            <Link
              key={to}
              to={to}
              className={cn(
                'flex-1 flex flex-col items-center gap-1 py-3 transition-colors',
                isActive ? 'text-brand-400' : 'text-slate-500 hover:text-slate-300'
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
