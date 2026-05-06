import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Wrench, Mail, Lock, User, Phone, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { supabase } from '@/config/supabase'
import { useAuthStore } from '@/stores/authStore'

export default function Register() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const defaultRole = params.get('role') === 'workshop_owner' ? 'workshop_owner' : 'customer'

  const [form, setForm] = useState({
    full_name: '', email: '', phone: '', password: '',
    role: defaultRole as 'customer' | 'workshop_owner',
  })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { user } = useAuthStore()

  useEffect(() => {
    if (user) {
      if (user.role === 'workshop_owner' || user.role === 'mechanic') {
        navigate('/dashboard')
      } else {
        navigate('/app')
      }
    }
  }, [user, navigate])

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { data, error: err } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { full_name: form.full_name, phone: form.phone, role: form.role },
      },
    })

    if (err) { setError(err.message); setLoading(false); return }

    if (data.user) {
      // Insert profile manually (trigger may handle this, but ensuring it exists)
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: form.full_name,
        phone: form.phone,
        role: form.role,
      })
    }
    
    // TIDAK PERLU NAVIGATE DISINI.
    // Sama seperti Login, biarkan useEffect global yang mendeteksi perubahan sesi dan me-redirect.
  }

  return (
    <div className="min-h-screen animated-gradient flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-brand-700/40">
            <Wrench className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold gradient-text">Bengkelin</h1>
          <p className="text-slate-500 text-sm mt-1">Buat akun baru</p>
        </div>

        <div className="glass rounded-2xl p-6">
          <form onSubmit={handleRegister} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 bg-red-900/30 border border-red-800/50 text-red-300 text-sm px-4 py-3 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            {/* Role selector */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Daftar sebagai</label>
              <div className="grid grid-cols-2 gap-2">
                {(['customer', 'workshop_owner'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, role: r }))}
                    className={`py-2.5 rounded-xl text-sm font-semibold transition-all border ${
                      form.role === r
                        ? 'bg-brand-500/20 border-brand-500/60 text-brand-400'
                        : 'border-white/10 text-slate-500 hover:border-white/20'
                    }`}
                  >
                    <span className="flex items-center justify-center gap-1.5">
                      {r === 'customer' ? <User className="w-4 h-4"/> : <Wrench className="w-4 h-4"/>}
                      {r === 'customer' ? 'Customer' : 'Pemilik Bengkel'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Full name */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Nama Lengkap</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text" value={form.full_name} onChange={set('full_name')}
                  placeholder="Nama lengkap" required
                  className="w-full glass-light rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-600 outline-none border border-white/10 focus:border-brand-500/60 transition-colors"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Nomor HP</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="tel" value={form.phone} onChange={set('phone')}
                  placeholder="08xxxxxxxxxx"
                  className="w-full glass-light rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-600 outline-none border border-white/10 focus:border-brand-500/60 transition-colors"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email" value={form.email} onChange={set('email')}
                  placeholder="email@example.com" required
                  className="w-full glass-light rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-600 outline-none border border-white/10 focus:border-brand-500/60 transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type={showPass ? 'text' : 'password'} value={form.password} onChange={set('password')}
                  placeholder="Min. 8 karakter" required minLength={8}
                  className="w-full glass-light rounded-xl py-3 pl-10 pr-10 text-sm text-white placeholder-slate-600 outline-none border border-white/10 focus:border-brand-500/60 transition-colors"
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 text-white font-bold hover:from-brand-600 hover:to-brand-700 transition-all disabled:opacity-50 shadow-lg shadow-brand-700/30"
            >
              {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-4">
            Sudah punya akun?{' '}
            <Link to="/login" className="text-brand-400 font-semibold hover:text-brand-300">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
