import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Wrench, MapPin, Shield, Zap, ChevronRight, Star, Clock } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'

const features = [
  {
    icon: MapPin,
    title: 'Bengkel Terdekat',
    desc: 'Temukan bengkel terpercaya di sekitar lokasi Anda secara real-time.',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Shield,
    title: 'Transparan & Terverifikasi',
    desc: 'Semua biaya ditampilkan secara jelas. Tidak ada biaya tersembunyi.',
    color: 'from-brand-500 to-amber-500',
  },
  {
    icon: Zap,
    title: 'Tracking Real-time',
    desc: 'Pantau progres kendaraan Anda langsung dari smartphone.',
    color: 'from-purple-500 to-pink-500',
  },
]

const testimonials = [
  { name: 'Budi S.', rating: 5, text: 'Akhirnya bisa tau biaya servis dari awal, gak kaget lagi pas ambil motor!', city: 'Jakarta' },
  { name: 'Rina P.', rating: 5, text: 'Fitur approve biaya spare part sangat membantu. Tinggal klik setuju dari HP.', city: 'Bandung' },
  { name: 'Doni M.', rating: 4, text: 'Bengkelnya banyak pilihannya dan semua udah verified. Recommended!', city: 'Surabaya' },
]

export default function Landing() {
  const navigate = useNavigate()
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

  return (
    <div className="min-h-screen animated-gradient text-white">
      {/* Navbar */}
      <header className="glass sticky top-0 z-40 px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-700/40">
            <Wrench className="w-5 h-5 text-white" />
          </div>
          <span className="font-extrabold text-xl gradient-text">Bengkelin</span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Masuk
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-brand-500 hover:bg-brand-600 text-white transition-colors shadow-lg shadow-brand-700/30"
          >
            Daftar Gratis
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative px-4 md:px-8 pt-20 pb-24 text-center overflow-hidden">
        {/* Glow blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 left-1/4 w-[300px] h-[300px] bg-blue-500/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 glass-light px-4 py-1.5 rounded-full text-sm text-brand-300 font-medium mb-8">
            <Zap className="w-3.5 h-3.5" />
            Platform bengkel #1 di Indonesia
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
            Servis Kendaraan{' '}
            <span className="gradient-text">Transparan</span>
            {' '}& Terpercaya
          </h1>

          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10">
            Temukan bengkel terdekat, pantau progres servis real-time, dan setujui biaya tambahan langsung dari HP. Tidak ada lagi kejutan di kasir.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/register"
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-brand-500 to-brand-600 text-white font-bold text-base hover:from-brand-600 hover:to-brand-700 transition-all shadow-xl shadow-brand-700/30 hover:shadow-brand-700/50 hover:-translate-y-0.5"
            >
              Mulai Sekarang Gratis
              <ChevronRight className="w-4 h-4" />
            </Link>
            <Link
              to="/register?role=workshop_owner"
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl glass-light text-white font-bold text-base hover:border-brand-500/40 transition-all border border-white/10"
            >
              <Wrench className="w-4 h-4" />
              Daftarkan Bengkel Anda
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-4 max-w-lg mx-auto">
            {[
              { value: '500+', label: 'Bengkel Partner' },
              { value: '12K+', label: 'Pelanggan Aktif' },
              { value: '4.9★', label: 'Rating Rata-rata' },
            ].map((stat) => (
              <div key={stat.label} className="glass rounded-2xl p-4 text-center">
                <p className="text-2xl font-extrabold gradient-text">{stat.value}</p>
                <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 md:px-8 py-16 max-w-5xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-extrabold text-center mb-3">
          Kenapa Pilih <span className="gradient-text">Bengkelin</span>?
        </h2>
        <p className="text-slate-400 text-center mb-10 max-w-xl mx-auto">
          Kami hadir untuk menghapus ketidakpastian dalam dunia servis kendaraan.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {features.map((f) => (
            <div key={f.title} className="glass card-hover rounded-2xl p-6 group">
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}
              >
                <f.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 md:px-8 py-16 max-w-4xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-extrabold text-center mb-10">
          Cara Kerja <span className="gradient-text">Bengkelin</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'Cari Bengkel', desc: 'Filter berdasarkan lokasi, jenis kendaraan, atau layanan.', icon: MapPin },
            { step: '02', title: 'Booking', desc: 'Pilih walk-in, antar jemput, atau bantuan darurat.', icon: Clock },
            { step: '03', title: 'Tracking Live', desc: 'Pantau progres servis dari antrian hingga selesai.', icon: Zap },
            { step: '04', title: 'Approve & Bayar', desc: 'Setujui biaya tambahan dan bayar secara transparan.', icon: Shield },
          ].map((item, i) => (
            <div key={item.step} className="text-center">
              <div className="relative mx-auto w-14 h-14 rounded-2xl glass flex items-center justify-center mb-4 border border-brand-500/20">
                <item.icon className="w-6 h-6 text-brand-400" />
                <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {i + 1}
                </span>
              </div>
              <h4 className="font-bold text-white mb-1.5">{item.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-4 md:px-8 py-16 max-w-5xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-extrabold text-center mb-10">
          Kata Mereka
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {testimonials.map((t) => (
            <div key={t.name} className="glass card-hover rounded-2xl p-6">
              <div className="flex items-center gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-slate-300 text-sm leading-relaxed mb-4">"{t.text}"</p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 font-bold text-sm">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.city}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 md:px-8 py-20">
        <div className="max-w-2xl mx-auto glass rounded-3xl p-10 text-center border border-brand-500/20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-500/10 to-transparent pointer-events-none" />
          <Wrench className="w-12 h-12 text-brand-400 mx-auto mb-4" />
          <h2 className="text-2xl md:text-3xl font-extrabold mb-4">
            Siap Servis Lebih <span className="gradient-text">Tenang</span>?
          </h2>
          <p className="text-slate-400 mb-8">
            Bergabung dengan ribuan pelanggan yang sudah merasakan manfaat Bengkelin.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-brand-500 to-brand-600 text-white font-bold hover:from-brand-600 hover:to-brand-700 transition-all shadow-xl shadow-brand-700/30"
          >
            Daftar Gratis Sekarang
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="glass border-t border-white/8 px-4 md:px-8 py-8">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-brand-400" />
            <span className="font-bold gradient-text">Bengkelin</span>
          </div>
          <p className="text-xs text-slate-600">
            © 2025 Bengkelin. Platform Bengkel Transparan Indonesia.
          </p>
        </div>
      </footer>
    </div>
  )
}
