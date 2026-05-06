import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Outlet } from 'react-router-dom'
import { LayoutDashboard, Users, Store, LogOut, ShieldAlert, MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'

const navItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Overview' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/workshops', icon: Store, label: 'Workshops' },
  { to: '/admin/locations', icon: MapPin, label: 'Locations' },
]

export function AdminLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { signOut } = useAuthStore()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar Nav (Desktop) / Top Nav (Mobile) */}
      <aside className="bg-white border-r border-slate-200 w-full md:w-64 flex-shrink-0 flex flex-col">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
          <Link to="/admin" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-red-500 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-lg text-slate-900">Admin Panel</span>
          </Link>
          <button onClick={handleSignOut} className="md:hidden text-slate-500 hover:text-red-500">
            <LogOut className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 flex md:flex-col overflow-x-auto md:overflow-visible hide-scrollbar gap-2 md:gap-0">
          {navItems.map(({ to, icon: Icon, label }) => {
            const isActive = to === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(to)
            return (
              <Link
                key={to}
                to={to}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all font-semibold text-sm whitespace-nowrap',
                  isActive ? 'bg-red-50 text-red-600' : 'text-slate-500 hover:bg-slate-50'
                )}
              >
                <Icon className={cn('w-5 h-5', isActive ? 'text-red-500' : 'text-slate-400')} />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 hidden md:block">
          <button onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 w-full font-semibold text-sm transition-colors">
            <LogOut className="w-5 h-5" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto h-[calc(100vh-73px)] md:h-screen">
        <Outlet />
      </main>
    </div>
  )
}
