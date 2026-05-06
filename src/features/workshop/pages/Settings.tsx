import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { supabase } from '@/config/supabase'
import { Save, MapPin, Store, CheckCircle2, AlertCircle, Loader2, Car, Bike } from 'lucide-react'
import Map, { Marker, NavigationControl, GeolocateControl } from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import type { Workshop, Location } from '@/types'

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN

export default function WorkshopSettings() {
  const { user } = useAuthStore()
  const [workshop, setWorkshop] = useState<Partial<Workshop>>({
    name: '',
    description: '',
    address: '',
    city: '',
    lat: -6.2088,
    lng: 106.8456,
    category: [],
    services: [],
    is_active: true
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [locations, setLocations] = useState<Location[]>([])

  useEffect(() => {
    async function fetchLocations() {
      const { data } = await supabase.from('locations').select('*').order('name')
      if (data) setLocations(data)
    }
    fetchLocations()
  }, [])

  useEffect(() => {
    async function loadWorkshop() {
      if (!user) return
      try {
        const { data, error } = await supabase
          .from('workshops')
          .select('*')
          .eq('owner_id', user.id)
          .single()

        if (data) {
          setWorkshop(data)
        }
      } catch (error: any) {
        if (error.code !== 'PGRST116') { // PGRST116 is 'not found', which is expected for new users
          console.error('Error loading workshop:', error)
        }
      } finally {
        setLoading(false)
      }
    }
    loadWorkshop()
  }, [user])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setSaving(true)
    setMessage({ type: '', text: '' })

    try {
      const payload = {
        ...workshop,
        owner_id: user.id,
      }

      const { error } = await supabase
        .from('workshops')
        .upsert(payload)

      if (error) throw error
      
      setMessage({ type: 'success', text: 'Profil bengkel berhasil disimpan!' })
      setTimeout(() => setMessage({ type: '', text: '' }), 3000)
    } catch (err: any) {
      console.error('Error saving workshop:', err)
      setMessage({ type: 'error', text: err.message || 'Gagal menyimpan profil bengkel.' })
    } finally {
      setSaving(false)
    }
  }

  const toggleCategory = (cat: string) => {
    const cats = workshop.category || []
    if (cats.includes(cat)) {
      setWorkshop({ ...workshop, category: cats.filter(c => c !== cat) })
    } else {
      setWorkshop({ ...workshop, category: [...cats, cat] })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-white">Profil Bengkel</h2>
          <p className="text-sm text-slate-400">Atur informasi bengkel dan titik lokasi peta Anda.</p>
        </div>
      </div>

      {message.text && (
        <div className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm border ${
          message.type === 'success' 
            ? 'bg-green-500/10 border-green-500/20 text-green-400'
            : 'bg-red-500/10 border-red-500/20 text-red-400'
        }`}>
          {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          {message.text}
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Info */}
        <div className="space-y-6">
          <div className="glass p-6 rounded-2xl space-y-4">
            <h3 className="font-bold text-white flex items-center gap-2 mb-4">
              <Store className="w-5 h-5 text-brand-400" />
              Informasi Umum
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Nama Bengkel</label>
              <input
                type="text"
                required
                value={workshop.name || ''}
                onChange={(e) => setWorkshop({ ...workshop, name: e.target.value })}
                className="w-full glass-light rounded-xl px-4 py-3 text-sm text-white border border-white/10 focus:border-brand-500/50 outline-none"
                placeholder="Misal: Bengkel Maju Jaya"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Deskripsi Singkat</label>
              <textarea
                rows={3}
                value={workshop.description || ''}
                onChange={(e) => setWorkshop({ ...workshop, description: e.target.value })}
                className="w-full glass-light rounded-xl px-4 py-3 text-sm text-white border border-white/10 focus:border-brand-500/50 outline-none resize-none"
                placeholder="Ceritakan sedikit tentang bengkel Anda..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Kategori Kendaraan</label>
                <div className="flex gap-2">
                  {(['motor', 'mobil'] as const).map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                        workshop.category?.includes(cat)
                          ? 'bg-brand-500/20 border-brand-500/50 text-brand-400'
                          : 'glass-light border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center justify-center gap-1.5">
                        {cat === 'motor' ? <Bike className="w-3.5 h-3.5" /> : <Car className="w-3.5 h-3.5" />}
                        <span className="capitalize">{cat}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Status Buka/Tutup</label>
                <button
                  type="button"
                  onClick={() => setWorkshop({ ...workshop, is_active: !workshop.is_active })}
                  className={`w-full py-2 rounded-xl text-xs font-bold border transition-all ${
                    workshop.is_active
                      ? 'bg-green-500/20 border-green-500/50 text-green-400'
                      : 'bg-red-500/20 border-red-500/50 text-red-400'
                  }`}
                >
                  {workshop.is_active ? '🟢 Sedang Buka' : '🔴 Sedang Tutup'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Location & Map */}
        <div className="space-y-6">
          <div className="glass p-6 rounded-2xl space-y-4">
            <h3 className="font-bold text-white flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-brand-400" />
              Lokasi & Peta
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Kota</label>
                <select
                  required
                  value={workshop.city || ''}
                  onChange={(e) => setWorkshop({ ...workshop, city: e.target.value })}
                  className="w-full glass-light rounded-xl px-4 py-3 text-sm text-white border border-white/10 focus:border-brand-500/50 outline-none appearance-none cursor-pointer"
                >
                  <option value="" disabled className="bg-slate-900 text-slate-500">Pilih Kota</option>
                  {locations.map(loc => (
                    <option key={loc.id} value={loc.name} className="bg-slate-900 text-white">{loc.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Alamat Lengkap</label>
                <input
                  type="text"
                  required
                  value={workshop.address || ''}
                  onChange={(e) => setWorkshop({ ...workshop, address: e.target.value })}
                  className="w-full glass-light rounded-xl px-4 py-3 text-sm text-white border border-white/10 focus:border-brand-500/50 outline-none"
                  placeholder="Jl. Raya Contoh No.123"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Pinpoint Lokasi Peta (Geser Peta)</label>
              <p className="text-[10px] text-slate-500 mb-3">Posisikan pin emas tepat di lokasi bengkel Anda agar customer bisa menemukan Anda.</p>
              <div className="h-[250px] w-full rounded-xl overflow-hidden border border-white/10 relative">
                <Map
                  initialViewState={{
                    longitude: workshop.lng || 106.8456,
                    latitude: workshop.lat || -6.2088,
                    zoom: 13
                  }}
                  mapStyle="mapbox://styles/mapbox/light-v11"
                  mapboxAccessToken={MAPBOX_TOKEN}
                  onMove={(e) => {
                    setWorkshop({
                      ...workshop,
                      lng: e.viewState.longitude,
                      lat: e.viewState.latitude
                    })
                  }}
                >
                  <GeolocateControl 
                    position="bottom-right" 
                    trackUserLocation={false} 
                    showUserHeading={false}
                  />
                  <NavigationControl position="bottom-right" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10">
                    <div className="w-8 h-8 bg-brand-500 rounded-full flex items-center justify-center shadow-lg shadow-brand-500/50 border-[3px] border-white">
                      <Store className="w-3.5 h-3.5 text-white" />
                    </div>
                    {/* Shadow indicator */}
                    <div className="w-2 h-2 bg-black/40 rounded-full mx-auto mt-1 blur-[1px]" />
                  </div>
                </Map>
              </div>
              <div className="flex gap-4 mt-2">
                <div className="flex-1 bg-black/20 rounded-lg p-2 border border-white/5">
                  <p className="text-[10px] text-slate-500">Lat</p>
                  <p className="text-xs text-white font-mono">{workshop.lat?.toFixed(5)}</p>
                </div>
                <div className="flex-1 bg-black/20 rounded-lg p-2 border border-white/5">
                  <p className="text-[10px] text-slate-500">Lng</p>
                  <p className="text-xs text-white font-mono">{workshop.lng?.toFixed(5)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="lg:col-span-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 text-white font-bold hover:from-brand-600 hover:to-brand-700 transition-all disabled:opacity-50 shadow-lg shadow-brand-500/20"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Menyimpan...' : 'Simpan Profil'}
          </button>
        </div>
      </form>
    </div>
  )
}
