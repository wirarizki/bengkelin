import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, ClipboardList, Settings, LogOut, Wrench, Bell, Calculator } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useNotificationStore } from '@/stores/notificationStore'

const navItems = [
  { to: '/dashboard',          icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/dashboard/pos',      icon: Calculator,      label: 'Kasir / POS' },
  { to: '/dashboard/orders',   icon: ClipboardList,   label: 'Order Masuk' },
  { to: '/dashboard/settings', icon: Settings,        label: 'Pengaturan' },
]

export function WorkshopLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { signOut, user } = useAuthStore()
  const { unreadCount } = useNotificationStore()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen animated-gradient flex">
      {/* Sidebar (desktop) */}
      <aside className="hidden md:flex flex-col w-64 glass border-r border-white/8 shrink-0">
        <div className="p-5 border-b border-white/8">
          <Link to="/dashboard" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
              <Wrench className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-extrabold text-white">Bengkelin</p>
              <p className="text-xs text-slate-500">Workshop Dashboard</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(({ to, icon: Icon, label, exact }) => {
            const isActive = exact
              ? location.pathname === to
              : location.pathname.startsWith(to)
            return (
              <Link
                key={to}
                to={to}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                  isActive
                    ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-white/8">
          {user && (
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 font-bold text-sm">
                {user.full_name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{user.full_name}</p>
                <p className="text-xs text-slate-500 capitalize">{user.role.replace('_', ' ')}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="glass border-b border-white/8 px-6 py-4 flex items-center justify-between shrink-0">
          <h1 className="font-bold text-white text-lg">
            {navItems.find((n) =>
              n.exact
                ? location.pathname === n.to
                : location.pathname.startsWith(n.to)
            )?.label ?? 'Dashboard'}
          </h1>
          <button className="relative w-9 h-9 rounded-xl glass-light flex items-center justify-center text-slate-300 hover:text-white transition-colors">
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        </header>

        <main className="flex-1 overflow-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden glass fixed bottom-0 left-0 right-0 z-40 flex items-center border-t border-white/8">
        {navItems.map(({ to, icon: Icon, label, exact }) => {
          const isActive = exact
            ? location.pathname === to
            : location.pathname.startsWith(to)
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
