import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { supabase } from '@/config/supabase'
import { useAuthStore } from '@/stores/authStore'
import { RatingStars } from '@/components/common/RatingStars'
import { formatRupiah } from '@/lib/utils'
import {
  MapPin, Star, CheckCircle, ChevronRight, Loader2,
  ArrowLeft, Wrench, Car, Truck, Zap, Clock, Bike
} from 'lucide-react'
import type { Workshop, Vehicle } from '@/types'

const SERVICE_OPTIONS = [
  { id: 'tune_up', label: 'Tune Up' },
  { id: 'ganti_oli', label: 'Ganti Oli' },
  { id: 'servis_rem', label: 'Servis Rem' },
  { id: 'ganti_ban', label: 'Ganti Ban' },
  { id: 'body_repair', label: 'Body Repair' },
  { id: 'kelistrikan', label: 'Kelistrikan' },
  { id: 'ac', label: 'Servis AC' },
  { id: 'lainnya', label: 'Lainnya' },
]

export default function WorkshopDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const [showBooking, setShowBooking] = useState(false)
  const [form, setForm] = useState({
    vehicleId: '',
    orderType: 'walk_in' as 'walk_in' | 'pickup' | 'roadside',
    complaint: '',
    selectedServices: [] as string[],
    pickupAddress: '',
  })

  const { data: workshop, isLoading } = useQuery({
    queryKey: ['workshop', id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workshops')
        .select('*, reviews(*)')
        .eq('id', id!)
        .single()
      if (error) throw error
      return data as Workshop
    },
  })

  const { data: vehicles = [] } = useQuery({
    queryKey: ['vehicles', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from('vehicles')
        .select('*')
        .eq('owner_id', user!.id)
      return (data ?? []) as Vehicle[]
    },
  })

  const createOrder = useMutation({
    mutationFn: async () => {
      if (!user || !id) throw new Error('Missing data')
      const { data, error } = await supabase
        .from('service_orders')
        .insert({
          customer_id: user.id,
          workshop_id: id,
          vehicle_id: form.vehicleId,
          order_type: form.orderType,
          complaint: form.complaint || null,
          pickup_address: form.orderType !== 'walk_in' ? form.pickupAddress : null,
          status: 'antrian',
          base_cost: 0,
          total_cost: 0,
        })
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      navigate(`/app/track/${data.id}`)
    },
  })

  const toggleService = (svc: string) => {
    setForm((f) => ({
      ...f,
      selectedServices: f.selectedServices.includes(svc)
        ? f.selectedServices.filter((s) => s !== svc)
        : [...f.selectedServices, svc],
    }))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
      </div>
    )
  }

  if (!workshop) {
    return <p className="text-center text-red-400 py-8">Bengkel tidak ditemukan</p>
  }

  const canSubmit = form.vehicleId && (form.orderType === 'walk_in' || form.pickupAddress)

  return (
    <div className="pb-6">
      {/* Header */}
      <div className="px-4 pt-4 mb-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>
      </div>

      {/* Cover / Hero */}
      <div className="mx-4 glass rounded-2xl p-5 mb-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/10 to-transparent pointer-events-none" />
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-700/30 shrink-0">
            <Wrench className="w-7 h-7 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-extrabold text-white text-lg leading-tight">{workshop.name}</h1>
              {workshop.is_verified && (
                <span className="text-[10px] font-semibold text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full border border-green-400/20">
                  ✓ Verified
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-slate-400 text-xs">
              <MapPin className="w-3 h-3" />
              <span>{workshop.address}, {workshop.city}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <RatingStars rating={workshop.rating_avg} showValue size="md" />
          <span className="text-xs text-slate-500">({workshop.review_count} ulasan)</span>
        </div>

        {workshop.description && (
          <p className="text-sm text-slate-400 mt-3 leading-relaxed">{workshop.description}</p>
        )}

        {/* Category tags */}
        <div className="flex gap-2 mt-3 flex-wrap">
          {workshop.category?.map((c) => (
            <span key={c} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-brand-500/15 text-brand-400 border border-brand-500/25">
              {c === 'motor' ? <Bike className="w-3.5 h-3.5" /> : <Car className="w-3.5 h-3.5" />}
              <span className="capitalize">{c}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Services */}
      {workshop.services && workshop.services.length > 0 && (
        <div className="mx-4 glass rounded-2xl p-5 mb-4">
          <h2 className="font-bold text-white mb-3">Layanan Tersedia</h2>
          <div className="flex flex-wrap gap-2">
            {workshop.services.map((s) => (
              <span key={s} className="text-xs font-medium px-3 py-1.5 rounded-xl glass-light text-slate-300 border border-white/8">
                {SERVICE_OPTIONS.find((o) => o.id === s)?.label ?? s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Order type options */}
      <div className="mx-4 glass rounded-2xl p-5 mb-4">
        <h2 className="font-bold text-white mb-3">Pilih Jenis Layanan</h2>
        <div className="grid grid-cols-3 gap-2">
          {[
            { type: 'walk_in', icon: Wrench, label: 'Walk In', desc: 'Langsung ke bengkel' },
            { type: 'pickup', icon: Truck, label: 'Pick Up', desc: 'Dijemput dari rumah' },
            { type: 'roadside', icon: Zap, label: 'Darurat', desc: 'Bantuan di jalan' },
          ].map(({ type, icon: Icon, label, desc }) => (
            <button
              key={type}
              onClick={() => {
                setForm((f) => ({ ...f, orderType: type as typeof f.orderType }))
                setShowBooking(true)
              }}
              className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all text-center ${
                form.orderType === type && showBooking
                  ? 'bg-brand-500/20 border-brand-500/50 text-brand-400'
                  : 'glass-light border-white/8 text-slate-400 hover:border-brand-500/30 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <div>
                <p className="text-xs font-bold">{label}</p>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">{desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Booking form */}
      {showBooking && (
        <div className="mx-4 glass rounded-2xl p-5 mb-4 border border-brand-500/20 space-y-4">
          <h2 className="font-bold text-white">Detail Booking</h2>

          {/* Vehicle select */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-1.5">
              <Car className="w-4 h-4 text-brand-400" /> Kendaraan
            </label>
            {vehicles.length === 0 ? (
              <div className="glass-light rounded-xl p-4 text-center">
                <p className="text-sm text-slate-500 mb-2">Belum ada kendaraan terdaftar</p>
                <button
                  onClick={() => navigate('/app/profile')}
                  className="text-xs text-brand-400 font-semibold hover:text-brand-300"
                >
                  + Tambah Kendaraan
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {vehicles.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setForm((f) => ({ ...f, vehicleId: v.id }))}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all text-left ${
                      form.vehicleId === v.id
                        ? 'bg-brand-500/15 border-brand-500/50'
                        : 'glass-light border-white/8 hover:border-white/20'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {v.brand} {v.model} ({v.year})
                      </p>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">{v.plate_no}</p>
                    </div>
                    {form.vehicleId === v.id && (
                      <CheckCircle className="w-4 h-4 text-brand-400 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Pickup address (if not walk_in) */}
          {form.orderType !== 'walk_in' && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                {form.orderType === 'pickup' ? 'Alamat Penjemputan' : 'Lokasi Kendaraan Mogok'}
              </label>
              <textarea
                value={form.pickupAddress}
                onChange={(e) => setForm((f) => ({ ...f, pickupAddress: e.target.value }))}
                placeholder="Masukkan alamat lengkap..."
                rows={3}
                className="w-full glass-light rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 border border-white/10 outline-none focus:border-brand-500/50 transition-colors resize-none"
              />
            </div>
          )}

          {/* Complaint */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Keluhan / Deskripsi Masalah
            </label>
            <textarea
              value={form.complaint}
              onChange={(e) => setForm((f) => ({ ...f, complaint: e.target.value }))}
              placeholder="Contoh: Mesin terasa kasar, rem kurang pakem, dll..."
              rows={3}
              className="w-full glass-light rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 border border-white/10 outline-none focus:border-brand-500/50 transition-colors resize-none"
            />
          </div>

          {/* Submit */}
          <button
            onClick={() => createOrder.mutate()}
            disabled={!canSubmit || createOrder.isPending}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 text-white font-bold hover:from-brand-600 hover:to-brand-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-brand-700/30"
          >
            {createOrder.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                Buat Order Sekarang
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>

          {!canSubmit && (
            <p className="text-xs text-slate-600 text-center">
              {!form.vehicleId ? 'Pilih kendaraan terlebih dahulu' : 'Isi alamat penjemputan'}
            </p>
          )}
        </div>
      )}

      {/* Reviews */}
      {workshop.reviews && workshop.reviews.length > 0 && (
        <div className="mx-4 glass rounded-2xl p-5">
          <h2 className="font-bold text-white mb-4 flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-400" />
            Ulasan Pelanggan
          </h2>
          <div className="space-y-4">
            {workshop.reviews.slice(0, 5).map((r: any) => (
              <div key={r.id} className="glass-light rounded-xl p-4 border border-white/5">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 text-xs font-bold">
                    {r.customer_id?.slice(0, 1).toUpperCase() ?? 'U'}
                  </div>
                  <RatingStars rating={r.rating} size="sm" />
                  <span className="text-xs text-slate-600 ml-auto">
                    <Clock className="w-3 h-3 inline mr-1" />
                    {new Date(r.created_at).toLocaleDateString('id-ID')}
                  </span>
                </div>
                {r.comment && <p className="text-sm text-slate-400 leading-relaxed">"{r.comment}"</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
