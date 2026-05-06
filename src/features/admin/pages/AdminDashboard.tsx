import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/config/supabase'
import { Users, Store, ClipboardList, ShieldAlert, CheckCircle2, XCircle, Trash2, Edit2, Loader2, MapPin, Plus } from 'lucide-react'
import type { Profile, Workshop, ServiceOrder, Location } from '@/types'
import { formatRupiah, formatDate } from '@/lib/utils'
import { useLocation } from 'react-router-dom'

export default function AdminDashboard() {
  const qc = useQueryClient()
  const location = useLocation()
  const currentTab = location.pathname.split('/').pop() || 'admin' // admin, users, workshops

  // Queries
  const { data: profiles = [], isLoading: loadingProfiles } = useQuery({
    queryKey: ['admin_profiles'],
    queryFn: async () => {
      const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })
      return (data || []) as Profile[]
    }
  })

  const { data: workshops = [], isLoading: loadingWorkshops } = useQuery({
    queryKey: ['admin_workshops'],
    queryFn: async () => {
      const { data } = await supabase.from('workshops').select('*, owner:profiles(*)').order('created_at', { ascending: false })
      return (data || []) as Workshop[]
    }
  })

  const { data: orders = [], isLoading: loadingOrders } = useQuery({
    queryKey: ['admin_orders'],
    queryFn: async () => {
      const { data } = await supabase.from('service_orders').select('*, customer:profiles(*), workshop:workshops(*)').order('created_at', { ascending: false }).limit(20)
      return (data || []) as ServiceOrder[]
    }
  })

  const { data: locations = [], isLoading: loadingLocations } = useQuery({
    queryKey: ['admin_locations'],
    queryFn: async () => {
      const { data } = await supabase.from('locations').select('*').order('name')
      return (data || []) as Location[]
    }
  })

  // Mutations
  const deleteProfile = useMutation({
    mutationFn: async (id: string) => {
      if (!confirm('Hapus user ini beserta seluruh datanya?')) throw new Error('Cancelled')
      // Deleting profile triggers auth deletion if cascading, or we just delete profile
      const { error } = await supabase.from('profiles').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin_profiles'] })
  })

  const toggleVerifyWorkshop = useMutation({
    mutationFn: async ({ id, is_verified }: { id: string, is_verified: boolean }) => {
      const { error } = await supabase.from('workshops').update({ is_verified: !is_verified }).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin_workshops'] })
  })

  const deleteWorkshop = useMutation({
    mutationFn: async (id: string) => {
      if (!confirm('Hapus bengkel ini?')) throw new Error('Cancelled')
      const { error } = await supabase.from('workshops').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin_workshops'] })
  })

  const addLocation = useMutation({
    mutationFn: async (name: string) => {
      const { error } = await supabase.from('locations').insert([{ name }])
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin_locations'] })
  })

  const deleteLocation = useMutation({
    mutationFn: async (id: string) => {
      if (!confirm('Hapus lokasi ini?')) throw new Error('Cancelled')
      const { error } = await supabase.from('locations').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin_locations'] })
  })

  // Renders
  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: profiles.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
          { label: 'Total Workshops', value: workshops.length, icon: Store, color: 'text-brand-600', bg: 'bg-brand-100' },
          { label: 'Total Orders', value: orders.length, icon: ClipboardList, color: 'text-orange-600', bg: 'bg-orange-100' },
          { label: 'Verified Workshops', value: workshops.filter(w => w.is_verified).length, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-100' },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg}`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
        <div className="p-5 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-lg">Orderan Terbaru</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="px-5 py-3">ID Order</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Bengkel</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.slice(0, 10).map((o) => (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-mono text-slate-500">{o.id.slice(0, 8)}</td>
                  <td className="px-5 py-3 font-semibold text-slate-700">{o.customer?.full_name || '-'}</td>
                  <td className="px-5 py-3 font-semibold text-slate-700">{o.workshop?.name || '-'}</td>
                  <td className="px-5 py-3">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-600">
                      {o.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-500">{formatDate(o.created_at)}</td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-slate-500">Belum ada orderan.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )

  const renderUsers = () => (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-bold text-slate-900 text-lg">Manajemen Pengguna</h3>
      </div>
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
            <tr>
              <th className="px-5 py-3">Nama Lengkap</th>
              <th className="px-5 py-3">Telepon</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Terdaftar Pada</th>
              <th className="px-5 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {profiles.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-5 py-3 font-semibold text-slate-700">{p.full_name || '-'}</td>
                <td className="px-5 py-3 text-slate-600">{p.phone || '-'}</td>
                <td className="px-5 py-3">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                    p.role === 'admin' ? 'bg-red-100 text-red-600' :
                    p.role === 'workshop_owner' ? 'bg-brand-100 text-brand-600' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    {p.role}
                  </span>
                </td>
                <td className="px-5 py-3 text-slate-500">{formatDate(p.created_at)}</td>
                <td className="px-5 py-3">
                  <button onClick={() => deleteProfile.mutate(p.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )

  const renderWorkshops = () => (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-bold text-slate-900 text-lg">Manajemen Bengkel</h3>
      </div>
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
            <tr>
              <th className="px-5 py-3">Nama Bengkel</th>
              <th className="px-5 py-3">Pemilik</th>
              <th className="px-5 py-3">Kota</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Verified</th>
              <th className="px-5 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {workshops.map((w) => (
              <tr key={w.id} className="hover:bg-slate-50">
                <td className="px-5 py-3 font-bold text-slate-700">{w.name}</td>
                <td className="px-5 py-3 font-medium text-slate-600">{w.owner?.full_name || '-'}</td>
                <td className="px-5 py-3 text-slate-500">{w.city}</td>
                <td className="px-5 py-3">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${w.is_active ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {w.is_active ? 'Buka' : 'Tutup'}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <button 
                    onClick={() => toggleVerifyWorkshop.mutate({ id: w.id, is_verified: w.is_verified })}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${w.is_verified ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                  >
                    {w.is_verified ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {w.is_verified ? 'Verified' : 'Unverified'}
                  </button>
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-1">
                    <button onClick={() => deleteWorkshop.mutate(w.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )

  const renderLocations = () => (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-bold text-slate-900 text-lg">Manajemen Lokasi</h3>
        <button 
          onClick={() => {
            const name = prompt('Masukkan nama lokasi baru:')
            if (name) addLocation.mutate(name)
          }}
          className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white rounded-xl font-bold hover:bg-brand-600 transition-colors"
        >
          <Plus className="w-4 h-4" /> Tambah Lokasi
        </button>
      </div>
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
            <tr>
              <th className="px-5 py-3">ID</th>
              <th className="px-5 py-3">Nama Kota/Lokasi</th>
              <th className="px-5 py-3">Dibuat Pada</th>
              <th className="px-5 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {locations.map((loc) => (
              <tr key={loc.id} className="hover:bg-slate-50">
                <td className="px-5 py-3 font-mono text-slate-500 text-xs">{loc.id.slice(0, 8)}...</td>
                <td className="px-5 py-3 font-bold text-slate-700">{loc.name}</td>
                <td className="px-5 py-3 text-slate-500">{formatDate(loc.created_at)}</td>
                <td className="px-5 py-3">
                  <button onClick={() => deleteLocation.mutate(loc.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {locations.length === 0 && (
              <tr><td colSpan={4} className="px-5 py-8 text-center text-slate-500">Belum ada data lokasi.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )

  if (loadingProfiles || loadingWorkshops || loadingOrders || loadingLocations) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="w-8 h-8 text-red-400 animate-spin" />
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 h-full">
      <div className="max-w-6xl mx-auto h-full flex flex-col">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-slate-900 capitalize">
            {currentTab === 'admin' ? 'Overview' : currentTab}
          </h1>
          <p className="text-sm text-slate-500 mt-1">Kelola data platform Bengkelin.</p>
        </div>

        <div className="flex-1">
          {currentTab === 'users' && renderUsers()}
          {currentTab === 'workshops' && renderWorkshops()}
          {currentTab === 'locations' && renderLocations()}
          {currentTab === 'admin' && renderOverview()}
        </div>
      </div>
    </div>
  )
}
