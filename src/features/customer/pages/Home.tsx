import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search, MapPin, Filter, Loader2, Star, ChevronRight, Zap, Truck, Wrench, Car, Bike, Navigation, Clock } from 'lucide-react'
import { supabase } from '@/config/supabase'
import Map, { Marker, Popup } from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import { RatingStars } from '@/components/common/RatingStars'
import type { Workshop, Location } from '@/types'

export default function CustomerHome() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<'all' | 'motor' | 'mobil'>('all')
  const [selectedCity, setSelectedCity] = useState<string>('all')
  const [sortByDistance, setSortByDistance] = useState(false)
  const [userCoords, setUserCoords] = useState<{ lat: number, lng: number } | null>(null)
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list')
  const [selectedWorkshop, setSelectedWorkshop] = useState<Workshop | null>(null)

  const [viewState, setViewState] = useState({
    longitude: 114.590111, // Banjarmasin center
    latitude: -3.316694,
    zoom: 12
  })

  const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN

  const handleNearMe = () => {
    if (!sortByDistance) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords
            setUserCoords({ lat: latitude, lng: longitude })
            setSortByDistance(true)
            setViewState({
              ...viewState,
              latitude,
              longitude,
              zoom: 14
            })
          },
          (err) => {
            console.error('Error getting location:', err)
            alert('Gagal mendapatkan lokasi. Pastikan izin lokasi aktif.')
          }
        )
      }
    } else {
      setSortByDistance(false)
    }
  }

  const { data: locations = [] } = useQuery({
    queryKey: ['locations'],
    queryFn: async () => {
      const { data, error } = await supabase.from('locations').select('*').order('name')
      if (error) return []
      return data as Location[]
    }
  })

  const { data: workshops = [], isLoading } = useQuery({
    queryKey: ['workshops', category, selectedCity],
    queryFn: async () => {
      let q = supabase
        .from('workshops')
        .select('*')
        .eq('is_active', true)
        .eq('is_verified', true)
        .order('rating_avg', { ascending: false })

      if (category !== 'all') {
        q = q.contains('category', [category])
      }

      if (selectedCity !== 'all') {
        q = q.eq('city', selectedCity)
      }

      const { data, error } = await q.limit(50)
      if (error) throw error
      return (data ?? []) as Workshop[]
    },
  })

  let filtered = workshops.filter((w) =>
    w.name.toLowerCase().includes(search.toLowerCase()) ||
    w.city.toLowerCase().includes(search.toLowerCase())
  )

  if (sortByDistance && userCoords) {
    filtered = [...filtered].sort((a, b) => {
      const distA = Math.pow((a.lat || 0) - userCoords.lat, 2) + Math.pow((a.lng || 0) - userCoords.lng, 2)
      const distB = Math.pow((b.lat || 0) - userCoords.lat, 2) + Math.pow((b.lng || 0) - userCoords.lng, 2)
      return distA - distB
    })
  }

  return (
    <div className="px-4 pt-5 pb-6 space-y-6">
      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => alert('Pilih bengkel di bawah ini, lalu pilih opsi "Reservasi" pada halaman detail bengkel.')}
          style={{ background: 'linear-gradient(135deg, #f97316 0%, #fb923c 100%)' }}
          className="card-hover rounded-2xl p-4 text-left group shadow-lg shadow-orange-300/40"
        >
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Clock className="w-5 h-5" style={{ color: '#ffffff' }} />
          </div>
          <p className="font-bold text-sm" style={{ color: '#ffffff' }}>Reservasi Antrian</p>
          <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.75)' }}>Booking tempat dari rumah</p>
        </button>
        <button
          onClick={() => {
            handleNearMe();
            alert('Mencari bengkel terdekat... Pilih bengkel dan gunakan opsi "Darurat di Jalan".');
          }}
          style={{ background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)' }}
          className="card-hover rounded-2xl p-4 text-left group shadow-lg shadow-red-300/40"
        >
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Zap className="w-5 h-5" style={{ color: '#ffffff' }} />
          </div>
          <p className="font-bold text-sm" style={{ color: '#ffffff' }}>Darurat di Jalan</p>
          <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.75)' }}>Panggil mekanik sekarang</p>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          placeholder="Cari nama bengkel atau kota..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full glass rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-slate-600 outline-none border border-white/10 focus:border-brand-500/50 transition-colors"
        />
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {(['all', 'motor', 'mobil'] as const).map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              category === c
                ? 'bg-brand-500 text-white shadow-lg shadow-brand-700/30'
                : 'glass-light text-slate-400 hover:text-white border border-white/8'
            }`}
          >
            <span className="flex items-center gap-1.5">
              {c === 'all' && <Wrench className="w-3.5 h-3.5" />}
              {c === 'motor' && <Bike className="w-3.5 h-3.5" />}
              {c === 'mobil' && <Car className="w-3.5 h-3.5" />}
              <span className="capitalize">{c === 'all' ? 'Semua' : c}</span>
            </span>
          </button>
        ))}
        <button className="ml-auto px-3 py-2 rounded-xl glass-light text-slate-400 hover:text-white transition-colors border border-white/8">
          <Filter className="w-4 h-4" />
        </button>
      </div>

      {/* Workshop list section */}
      <div>
        <div className="flex flex-col gap-4 mb-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900 text-xl">Cari Bengkel</h2>
            <div className="glass-light flex rounded-xl overflow-hidden border border-slate-200 p-1">
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${viewMode === 'list' ? 'bg-brand-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
              >
                List
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${viewMode === 'map' ? 'bg-brand-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
              >
                Map
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            {/* Dropdown Lokasi */}
            <div className="flex-1 relative group">
              <select 
                value={selectedCity} 
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full bg-white rounded-xl px-4 py-3 text-sm text-slate-700 outline-none border border-slate-200 focus:border-brand-300 appearance-none cursor-pointer shadow-sm group-hover:border-slate-300 transition-all"
              >
                <option value="all">Semua Lokasi</option>
                {locations.map(loc => (
                  <option key={loc.id} value={loc.name}>{loc.name}</option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <ChevronRight className="w-4 h-4 rotate-90" />
              </div>
            </div>

            {/* Filter Bengkel Terdekat */}
            <button
              onClick={handleNearMe}
              className={`px-5 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-2 border shadow-sm ${
                sortByDistance 
                  ? 'bg-brand-500 text-white border-brand-500 shadow-brand-200' 
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              <MapPin className={`w-4 h-4 ${sortByDistance ? 'text-white' : 'text-brand-500'}`} />
              Terdekat
            </button>
          </div>

          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-medium text-slate-500">{filtered.length} bengkel ditemukan</span>
            {sortByDistance && (
              <span className="text-[10px] font-bold text-brand-600 bg-brand-50 px-2.5 py-1 rounded-full animate-pulse flex items-center gap-1.5">
                <Navigation className="w-3 h-3" />
                Menggunakan Lokasi GPS
              </span>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-slate-500 text-sm">Tidak ada bengkel ditemukan</p>
          </div>
        ) : viewMode === 'map' ? (
          <div className="h-[450px] w-full rounded-3xl overflow-hidden border border-white/10 relative shadow-2xl">
            <Map
              {...viewState}
              onMove={evt => setViewState(evt.viewState)}
              mapStyle="mapbox://styles/mapbox/light-v11"
              mapboxAccessToken={MAPBOX_TOKEN}
            >
              {/* User location marker */}
              {userCoords && (
                <Marker longitude={userCoords.lng} latitude={userCoords.lat} anchor="center">
                  <div className="relative">
                    <div className="w-6 h-6 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse" />
                    <div className="absolute inset-0 bg-blue-400 rounded-full animate-ping opacity-25" />
                  </div>
                </Marker>
              )}
              {filtered.map((w) => w.lat && w.lng && (
                <Marker 
                  key={w.id} 
                  longitude={w.lng} 
                  latitude={w.lat} 
                  anchor="bottom"
                  onClick={e => {
                    e.originalEvent.stopPropagation();
                    setSelectedWorkshop(w);
                  }}
                >
                  <div className="w-9 h-9 bg-brand-500 rounded-full flex items-center justify-center shadow-lg shadow-brand-500/50 border-[3px] border-white cursor-pointer transform hover:scale-110 transition-transform">
                    <Wrench className="w-4 h-4 text-white" />
                  </div>
                </Marker>
              ))}

              {selectedWorkshop && selectedWorkshop.lat && selectedWorkshop.lng && (
                <Popup
                  longitude={selectedWorkshop.lng}
                  latitude={selectedWorkshop.lat}
                  anchor="bottom"
                  offset={45}
                  onClose={() => setSelectedWorkshop(null)}
                  closeButton={false}
                  className="rounded-2xl overflow-hidden shadow-2xl"
                  style={{ borderRadius: '20px' }}
                >
                  <div className="p-4 bg-white border border-slate-100 text-left w-[200px] rounded-2xl">
                    <div className="flex items-center gap-1 mb-1">
                       <h3 className="font-bold text-slate-900 text-sm truncate">{selectedWorkshop.name}</h3>
                       {selectedWorkshop.is_verified && <span className="text-[10px] text-green-600">✓</span>}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 mb-3">
                       <MapPin className="w-3 h-3 shrink-0" />
                       <span className="truncate">{selectedWorkshop.address}</span>
                    </div>
                    <button 
                       onClick={() => navigate(`/app/workshop/${selectedWorkshop.id}`)} 
                       className="w-full py-2 bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-brand-500/20 transition-colors"
                    >
                       Lihat Detail
                    </button>
                  </div>
                </Popup>
              )}
            </Map>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((w) => (
              <button
                key={w.id}
                onClick={() => navigate(`/app/workshop/${w.id}`)}
                className="w-full card-hover rounded-2xl p-4 text-left group"
                style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f5f7ff 100%)', border: '1px solid rgba(99,102,241,0.12)', boxShadow: '0 4px 20px rgba(99,102,241,0.08)' }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)' }}>
                      <Wrench className="w-5 h-5" style={{ color: '#ffffff' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="font-bold truncate" style={{ color: '#1e293b' }}>{w.name}</p>
                        {w.is_verified && (
                          <span className="shrink-0 text-[10px] font-semibold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full border border-green-200">
                            ✓ Verified
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-xs mb-1.5" style={{ color: '#64748b' }}>
                        <MapPin className="w-3 h-3" />
                        <span className="truncate">{w.address}, {w.city}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <RatingStars rating={w.rating_avg} showValue />
                        <span className="text-xs" style={{ color: '#94a3b8' }}>({w.review_count} ulasan)</span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0 mt-1 transition-colors" style={{ color: '#c7d2fe' }} />
                </div>
                {w.category && (
                  <div className="flex gap-1.5 mt-3 flex-wrap pl-14">
                    {w.category.map((c) => (
                      <span key={c} className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: '#eef2ff', color: '#4f46e5', border: '1px solid #c7d2fe' }}>
                        {c === 'motor' ? <Bike className="w-3 h-3" /> : <Car className="w-3 h-3" />}
                        <span className="capitalize">{c}</span>
                      </span>
                    ))}
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
