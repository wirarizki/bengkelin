import { MapPin, PhoneCall, Zap, AlertTriangle, ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function CustomerEmergency() {
  return (
    <div className="px-4 pt-5 pb-6 space-y-5">
      {/* Warning header */}
      <div className="text-center py-6">
        <div className="relative inline-flex mb-4">
          <div className="absolute inset-0 bg-red-500 rounded-full blur-xl opacity-40 animate-pulse" />
          <div className="w-20 h-20 rounded-full bg-red-500 flex items-center justify-center shadow-xl shadow-red-500/50 relative z-10 border-4 border-red-400/30">
            <ShieldAlert className="w-10 h-10 text-white" />
          </div>
        </div>
        <h2 className="text-2xl font-extrabold text-white mb-2">Darurat / Mogok</h2>
        <p className="text-sm text-red-200">Bantuan cepat untuk kendaraan Anda</p>
      </div>

      {/* Location */}
      <div className="glass rounded-2xl p-4 border border-red-500/30">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5 text-red-400 animate-bounce" />
          </div>
          <div>
            <p className="text-xs text-red-300 font-semibold mb-1">Lokasi Anda Saat Ini</p>
            <p className="text-sm text-white leading-tight">Sedang mendeteksi lokasi otomatis...</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <Link 
          to="/app"
          className="w-full flex items-center justify-between p-4 rounded-2xl glass-light border border-red-500/40 hover:bg-red-500/10 transition-colors group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="font-bold text-white text-sm">Panggil Bengkel Terdekat</p>
              <p className="text-xs text-red-200 mt-0.5">Mekanik datang ke lokasi Anda</p>
            </div>
          </div>
          <AlertTriangle className="w-5 h-5 text-red-400" />
        </Link>
        
        <button className="w-full flex items-center justify-between p-4 rounded-2xl glass-light border border-white/10 hover:bg-white/5 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-700 flex items-center justify-center">
              <PhoneCall className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="font-bold text-white text-sm">Hubungi Call Center</p>
              <p className="text-xs text-slate-400 mt-0.5">Bantuan customer service 24/7</p>
            </div>
          </div>
        </button>
      </div>
    </div>
  )
}
