import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Wrench, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { supabase } from '@/config/supabase'
import { useAuthStore } from '@/stores/authStore'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { user } = useAuthStore()

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        navigate('/admin')
      } else if (user.role === 'workshop_owner' || user.role === 'mechanic') {
        navigate('/dashboard')
      } else {
        navigate('/app')
      }
    }
  }, [user, navigate])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { data, error: err } = await supabase.auth.signInWithPassword({ email, password })

      if (err) {
        setError(err.message)
        setLoading(false)
        return
      }

      if (data.user) {
        // Ambil profil secara manual agar lebih cepat & pasti
        const { data: profile, error: pErr } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single()

        if (pErr || !profile) {
          console.error("Profile fetch error detail:", pErr);
          setError(`Gagal profil: ${pErr?.message || pErr?.code || 'Data tidak ditemukan di tabel profiles'}`);
          setLoading(false);
          return
        }

        if (profile.role === 'admin') {
          navigate('/admin')
        } else if (profile.role === 'workshop_owner' || profile.role === 'mechanic') {
          navigate('/dashboard')
        } else {
          navigate('/app')
        }
      }
    } catch (err: unknown) {
      setError('Terjadi kesalahan koneksi.')
      setLoading(false)
    } finally {
      // Jika masih di halaman ini setelah 5 detik, reset loading
      setTimeout(() => setLoading(false), 5000)
    }
  }

  return (
    <div className="min-h-screen animated-gradient flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-brand-700/40">
            <Wrench className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold gradient-text">Bengkelin</h1>
          <p className="text-slate-500 text-sm mt-1">Masuk ke akun Anda</p>
        </div>

        <div className="glass rounded-2xl p-6">
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 bg-red-900/30 border border-red-800/50 text-red-300 text-sm px-4 py-3 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  required
                  className="w-full glass-light rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-600 outline-none focus:border-brand-500/60 border border-white/10 transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full glass-light rounded-xl py-3 pl-10 pr-10 text-sm text-white placeholder-slate-600 outline-none focus:border-brand-500/60 border border-white/10 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 text-white font-bold hover:from-brand-600 hover:to-brand-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-brand-700/30"
            >
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-4">
            Belum punya akun?{' '}
            <Link to="/register" className="text-brand-400 font-semibold hover:text-brand-300">
              Daftar di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
