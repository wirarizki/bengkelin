import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/config/supabase'
import { useAuthStore } from '@/stores/authStore'
import { Save, User, Phone, Car, FileText, Loader2, Calculator } from 'lucide-react'
import toast from 'react-hot-toast'

export default function WorkshopPOS() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { user } = useAuthStore()

  const [form, setForm] = useState({
    guest_name: '',
    guest_whatsapp: '',
    vehicle_type: 'motor' as 'motor' | 'mobil',
    vehicle_brand: '',
    plate_no: '',
    complaint: ''
  })

  const createWalkInOrder = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Not authenticated')

      // Get workshop id
      const { data: workshop } = await supabase
        .from('workshops')
        .select('id')
        .eq('owner_id', user.id)
        .single()

      if (!workshop) throw new Error('Workshop not found')

      // Insert order
      const { data, error } = await supabase
        .from('service_orders')
        .insert({
          workshop_id: workshop.id,
          customer_id: user.id, // we use workshop owner as the customer for shadow accounts, or null if allowed
          order_type: 'walk_in',
          status: 'antrian',
          complaint: form.complaint,
          guest_name: form.guest_name,
          guest_whatsapp: form.guest_whatsapp,
          base_cost: 0,
          total_cost: 0
        })
        .select()
        .single()

      if (error) throw error

      // Note: A real app might create a shadow vehicle record, but for POS MVP,
      // we can just use the notes field or complaint to store the vehicle info temporarily
      // To do it properly, we update the order's notes with vehicle info
      const vehicleInfo = `${form.vehicle_type.toUpperCase()} - ${form.vehicle_brand} (${form.plate_no})`
      await supabase.from('service_orders').update({
        notes: `Kendaraan: ${vehicleInfo}\nKeluhan: ${form.complaint}`
      }).eq('id', data.id)

      return data
    },
    onSuccess: (data) => {
      toast.success('Pesanan Walk-In berhasil dibuat!')
      qc.invalidateQueries({ queryKey: ['workshop-orders'] })
      navigate(`/dashboard/order/${data.id}`)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Gagal membuat pesanan')
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.guest_name || !form.vehicle_brand || !form.plate_no) {
      toast.error('Mohon lengkapi data wajib')
      return
    }
    createWalkInOrder.mutate()
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="glass p-6 rounded-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center">
            <Calculator className="w-5 h-5 text-brand-400" />
          </div>
          <div>
            <h2 className="font-bold text-white text-lg">Kasir / POS Walk-In</h2>
            <p className="text-slate-400 text-sm">Daftarkan pelanggan yang datang langsung</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Customer Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-white border-b border-white/10 pb-2">Data Pelanggan</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" /> Nama Pelanggan *
                </label>
                <input
                  type="text"
                  required
                  value={form.guest_name}
                  onChange={e => setForm({ ...form, guest_name: e.target.value })}
                  className="w-full glass-light rounded-xl px-4 py-3 text-sm text-white border border-white/10 focus:border-brand-500/50 outline-none"
                  placeholder="Misal: Budi Santoso"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> Nomor WhatsApp
                </label>
                <input
                  type="text"
                  value={form.guest_whatsapp}
                  onChange={e => setForm({ ...form, guest_whatsapp: e.target.value })}
                  className="w-full glass-light rounded-xl px-4 py-3 text-sm text-white border border-white/10 focus:border-brand-500/50 outline-none"
                  placeholder="Misal: 08123456789 (opsional)"
                />
              </div>
            </div>
          </div>

          {/* Vehicle Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-white border-b border-white/10 pb-2 mt-6">Data Kendaraan</h3>
            
            <div className="flex gap-4 mb-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, vehicle_type: 'motor' })}
                className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all border ${
                  form.vehicle_type === 'motor' ? 'bg-brand-500/20 border-brand-500 text-brand-400' : 'glass-light border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                Motor
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, vehicle_type: 'mobil' })}
                className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all border ${
                  form.vehicle_type === 'mobil' ? 'bg-brand-500/20 border-brand-500 text-brand-400' : 'glass-light border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                Mobil
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5" /> Merk & Model *
                </label>
                <input
                  type="text"
                  required
                  value={form.vehicle_brand}
                  onChange={e => setForm({ ...form, vehicle_brand: e.target.value })}
                  className="w-full glass-light rounded-xl px-4 py-3 text-sm text-white border border-white/10 focus:border-brand-500/50 outline-none"
                  placeholder="Misal: Honda Beat 2022"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                  Plat Nomor *
                </label>
                <input
                  type="text"
                  required
                  value={form.plate_no}
                  onChange={e => setForm({ ...form, plate_no: e.target.value.toUpperCase() })}
                  className="w-full glass-light rounded-xl px-4 py-3 text-sm text-white border border-white/10 focus:border-brand-500/50 outline-none uppercase"
                  placeholder="Misal: DA 1234 XX"
                />
              </div>
            </div>
          </div>

          {/* Service Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-white border-b border-white/10 pb-2 mt-6">Detail Keluhan</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> Keluhan Pelanggan
              </label>
              <textarea
                rows={3}
                value={form.complaint}
                onChange={e => setForm({ ...form, complaint: e.target.value })}
                className="w-full glass-light rounded-xl px-4 py-3 text-sm text-white border border-white/10 focus:border-brand-500/50 outline-none resize-none"
                placeholder="Deskripsikan masalah yang dialami kendaraan..."
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={createWalkInOrder.isPending}
            className="w-full py-4 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2 mt-6"
          >
            {createWalkInOrder.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Save className="w-5 h-5" /> Buat Pesanan
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
