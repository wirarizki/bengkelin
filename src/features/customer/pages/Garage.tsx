import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/config/supabase'
import { useAuthStore } from '@/stores/authStore'
import { Car, Plus, Trash2, Loader2, Calendar, Bike } from 'lucide-react'
import type { Vehicle } from '@/types'

export default function CustomerGarage() {
  const { user } = useAuthStore()
  const qc = useQueryClient()
  const [showAddVehicle, setShowAddVehicle] = useState(false)
  const [vForm, setVForm] = useState({ type: 'motor' as 'motor' | 'mobil', brand: '', model: '', year: new Date().getFullYear(), plate_no: '' })

  const { data: vehicles = [], isLoading } = useQuery({
    queryKey: ['vehicles', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from('vehicles').select('*').eq('owner_id', user!.id).order('created_at')
      return (data ?? []) as Vehicle[]
    },
  })

  const addVehicle = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('vehicles').insert({ ...vForm, owner_id: user!.id })
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vehicles', user?.id] })
      setShowAddVehicle(false)
      setVForm({ type: 'motor', brand: '', model: '', year: new Date().getFullYear(), plate_no: '' })
    },
  })

  const deleteVehicle = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('vehicles').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vehicles', user?.id] }),
  })

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setVForm((f) => ({ ...f, [key]: key === 'year' ? +e.target.value : e.target.value }))

  return (
    <div className="px-4 pt-5 pb-6 space-y-5">
      <div className="glass rounded-2xl p-5 border border-brand-500/10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-white flex items-center gap-2 text-lg">
            <Car className="w-5 h-5 text-brand-400" /> Garasi Saya
          </h3>
          <button
            onClick={() => setShowAddVehicle(!showAddVehicle)}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 bg-brand-500/20 text-brand-400 rounded-lg hover:bg-brand-500/30 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah
          </button>
        </div>

        {/* Form Tambah Kendaraan */}
        {showAddVehicle && (
          <div className="glass-light rounded-xl p-4 mb-4 space-y-3 border border-brand-500/20">
            <p className="text-sm font-semibold text-brand-400">Tambah Kendaraan Baru</p>

            <div className="grid grid-cols-2 gap-2">
              {(['motor', 'mobil'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setVForm((f) => ({ ...f, type: t }))}
                  className={`py-2 rounded-lg text-sm font-semibold border transition-all ${
                    vForm.type === t
                      ? 'bg-brand-500/20 border-brand-500/50 text-brand-400'
                      : 'border-white/10 text-slate-500 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1.5">
                    {t === 'motor' ? <Bike className="w-4 h-4"/> : <Car className="w-4 h-4"/>} 
                    <span className="capitalize">{t}</span>
                  </div>
                </button>
              ))}
            </div>

            {[
              { key: 'brand', placeholder: 'Merek (Honda, Toyota...)', label: 'Merek' },
              { key: 'model', placeholder: 'Model (Vario, Avanza...)', label: 'Model' },
              { key: 'plate_no', placeholder: 'Plat nomor (B 1234 ABC)', label: 'Plat Nomor' },
            ].map(({ key, placeholder }) => (
              <input
                key={key}
                placeholder={placeholder}
                value={(vForm as any)[key]}
                onChange={set(key)}
                className="w-full glass rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-600 border border-white/10 outline-none focus:border-brand-500/50 transition-colors"
              />
            ))}

            <input
              type="number"
              placeholder="Tahun"
              value={vForm.year}
              onChange={set('year')}
              min={1990}
              max={new Date().getFullYear() + 1}
              className="w-full glass rounded-lg px-3 py-2.5 text-sm text-white border border-white/10 outline-none focus:border-brand-500/50 transition-colors"
            />

            <div className="flex gap-2">
              <button
                onClick={() => addVehicle.mutate()}
                disabled={!vForm.brand || !vForm.model || !vForm.plate_no || addVehicle.isPending}
                className="flex-1 py-2 rounded-xl bg-brand-500 text-white text-sm font-bold disabled:opacity-50 transition-opacity"
              >
                {addVehicle.isPending ? 'Menyimpan...' : 'Simpan'}
              </button>
              <button
                onClick={() => setShowAddVehicle(false)}
                className="px-4 py-2 rounded-xl glass-light text-slate-400 text-sm font-medium"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {/* Daftar Kendaraan */}
        {isLoading ? (
          <div className="flex justify-center py-6">
            <Loader2 className="w-6 h-6 text-brand-400 animate-spin" />
          </div>
        ) : vehicles.length === 0 ? (
          <div className="text-center py-6">
            <Car className="w-10 h-10 text-slate-700 mx-auto mb-2" />
            <p className="text-sm text-slate-500">Belum ada kendaraan terdaftar</p>
          </div>
        ) : (
          <div className="space-y-3">
            {vehicles.map((v) => (
              <div key={v.id} className="glass-light rounded-xl p-4 flex flex-col gap-3 hover:border-white/10 transition-colors border border-transparent">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center text-brand-500 shrink-0 border border-brand-100">
                      {v.type === 'motor' ? <Bike className="w-5 h-5"/> : <Car className="w-5 h-5"/>}
                    </div>
                    <div>
                      <p className="font-bold text-white text-sm">{v.brand} {v.model} <span className="text-slate-400 font-normal">({v.year})</span></p>
                      <p className="text-xs font-mono text-brand-300 bg-brand-500/10 px-1.5 py-0.5 rounded-md inline-block mt-1">{v.plate_no}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteVehicle.mutate(v.id)}
                    disabled={deleteVehicle.isPending}
                    className="w-8 h-8 rounded-lg hover:bg-red-500/20 flex items-center justify-center text-slate-600 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                {/* Fitur reminder dummy */}
                <div className="mt-1 flex items-center justify-between px-3 py-2 bg-slate-800/50 rounded-lg border border-white/5">
                   <div className="flex items-center gap-2">
                     <Calendar className="w-3.5 h-3.5 text-slate-400" />
                     <span className="text-xs text-slate-300">Servis terakhir: Belum ada</span>
                   </div>
                   <button className="text-[10px] text-brand-400 font-bold hover:underline">Lihat Riwayat</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
