import { useAuthStore } from '@/stores/authStore'
import { formatDate } from '@/lib/utils'
import { MapPin, CreditCard, HelpCircle, LogOut } from 'lucide-react'

export default function CustomerProfile() {
  const { user, signOut } = useAuthStore()

  return (
    <div className="px-4 pt-5 pb-6 space-y-5">
      {/* Profile card */}
      <div className="glass rounded-2xl p-5 border border-brand-500/10">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500/30 to-brand-700/30 flex items-center justify-center text-brand-400 text-2xl font-extrabold border border-brand-500/20">
            {user?.full_name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="font-extrabold text-white text-lg">{user?.full_name}</h2>
            <p className="text-sm text-slate-500 capitalize">{user?.role?.replace('_', ' ')}</p>
            {user?.phone && <p className="text-xs text-slate-600 mt-0.5">{user.phone}</p>}
          </div>
        </div>
        <div className="text-xs text-slate-600">
          Bergabung sejak {user?.created_at ? formatDate(user.created_at) : '-'}
        </div>
      </div>

      {/* Settings */}
      <div className="space-y-3">
        <button className="w-full glass-light rounded-2xl p-4 flex items-center gap-3 border border-white/5 hover:border-white/20 transition-colors text-left">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-white text-sm">Alamat Tersimpan</h3>
            <p className="text-xs text-slate-500 mt-0.5">Untuk kemudahan pick-up service</p>
          </div>
        </button>

        <button className="w-full glass-light rounded-2xl p-4 flex items-center gap-3 border border-white/5 hover:border-white/20 transition-colors text-left">
          <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center text-green-400 shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-white text-sm">Metode Pembayaran</h3>
            <p className="text-xs text-slate-500 mt-0.5">Kelola kartu & e-wallet</p>
          </div>
        </button>

        <button className="w-full glass-light rounded-2xl p-4 flex items-center gap-3 border border-white/5 hover:border-white/20 transition-colors text-left">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-white text-sm">Pusat Bantuan</h3>
            <p className="text-xs text-slate-500 mt-0.5">FAQ dan hubungi kami</p>
          </div>
        </button>
      </div>

      {/* Sign out */}
      <button
        onClick={signOut}
        className="w-full py-4 mt-8 rounded-2xl glass border border-red-500/20 flex items-center justify-center gap-2 text-red-400 font-bold hover:bg-red-500/10 transition-colors"
      >
        <LogOut className="w-5 h-5" />
        Keluar dari Akun
      </button>
    </div>
  )
}
