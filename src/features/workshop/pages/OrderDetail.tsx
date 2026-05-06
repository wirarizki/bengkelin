import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/config/supabase'
import { StatusBadge } from '@/components/common/StatusBadge'
import { formatRupiah, formatDate, STATUS_STEPS, STATUS_LABELS } from '@/lib/utils'
import { Loader2, ArrowLeft, Plus, ChevronRight, MessageCircle } from 'lucide-react'
import type { ServiceOrder, ServiceItem, OrderStatus, ItemType } from '@/types'

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  antrian:           'diagnosa',
  diagnosa:          'menunggu_approval',
  menunggu_approval: 'pengerjaan',
  pengerjaan:        'qc',
  qc:                'selesai',
}

export default function WorkshopOrderDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [showAddItem, setShowAddItem] = useState(false)
  const [newItem, setNewItem] = useState({ item_name: '', item_type: 'sparepart' as ItemType, quantity: 1, unit_price: 0 })

  const { data: order, isLoading } = useQuery({
    queryKey: ['order-detail', id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('service_orders')
        .select('*, customer:profiles!customer_id(full_name,phone), vehicle:vehicles(*), service_items(*)')
        .eq('id', id!)
        .single()
      if (error) throw error
      return data as ServiceOrder
    },
  })

  const updateStatus = useMutation({
    mutationFn: async (newStatus: OrderStatus) => {
      const { error } = await supabase
        .from('service_orders')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', id!)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['order-detail', id] }),
  })

  const addItem = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('service_items').insert({
        order_id: id!,
        ...newItem,
        approval_status: 'pending', // triggers real-time notification to customer
      })
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['order-detail', id] })
      setShowAddItem(false)
      setNewItem({ item_name: '', item_type: 'sparepart', quantity: 1, unit_price: 0 })
    },
  })

  if (isLoading) return <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 text-brand-400 animate-spin" /></div>
  if (!order) return <p className="text-center text-red-400 py-8">Order tidak ditemukan</p>

  const nextStatus = NEXT_STATUS[order.status as OrderStatus]
  const items = (order.service_items ?? []) as ServiceItem[]

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
        <ArrowLeft className="w-4 h-4" />
        Kembali
      </button>

      {/* Header */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-xs text-slate-500 font-mono">{order.id.slice(0, 8)}...</p>
            <p className="font-bold text-white text-lg mt-1">{order.guest_name || order.customer?.full_name}</p>
            <p className="text-sm text-slate-400">{order.guest_whatsapp || order.customer?.phone}</p>
          </div>
          <StatusBadge status={order.status as OrderStatus} />
        </div>
        <div className="text-sm text-slate-400">
          <p>{order.vehicle?.brand} {order.vehicle?.model} {order.vehicle?.year ? `(${order.vehicle?.year})` : ''}</p>
          <p className="font-mono text-xs mt-0.5">{order.vehicle?.plate_no}</p>
          {order.notes && order.order_type === 'walk_in' && (
            <p className="mt-2 text-xs text-slate-300 whitespace-pre-wrap">{order.notes}</p>
          )}
        </div>
        
        <div className="mt-4 pt-4 border-t border-white/10">
          <button
            onClick={() => {
              const waNumber = order.guest_whatsapp || order.customer?.phone
              if (!waNumber) {
                alert('Tidak ada nomor WhatsApp untuk pelanggan ini')
                return
              }
              const cleanNumber = waNumber.replace(/\D/g, '')
              const finalNumber = cleanNumber.startsWith('0') ? '62' + cleanNumber.slice(1) : cleanNumber
              const trackingUrl = `${window.location.origin}/app/track/${order.id}`
              const message = `Halo ${order.guest_name || order.customer?.full_name},\n\nIni adalah link tracking untuk kendaraan Anda. Klik link berikut untuk memantau status pengerjaan dan rincian biaya:\n${trackingUrl}\n\nTerima kasih.`
              window.open(`https://wa.me/${finalNumber}?text=${encodeURIComponent(message)}`, '_blank')
            }}
            className="flex items-center justify-center w-full gap-2 px-4 py-3 rounded-xl bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500 hover:text-white text-sm font-bold transition-all"
          >
            <MessageCircle className="w-5 h-5" /> Kirim Tracking Link via WA
          </button>
        </div>
        {order.complaint && (
          <div className="mt-3 bg-slate-800/50 rounded-xl p-3 text-sm text-slate-300">
            <span className="text-xs text-slate-500 block mb-1">Keluhan:</span>
            {order.complaint}
          </div>
        )}
      </div>

      {/* Status control */}
      {order.status !== 'selesai' && order.status !== 'dibatalkan' && nextStatus && (
        <button
          onClick={() => updateStatus.mutate(nextStatus)}
          disabled={updateStatus.isPending}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-brand-500 to-brand-600 text-white font-bold hover:from-brand-600 hover:to-brand-700 transition-all disabled:opacity-50 shadow-lg shadow-brand-700/30 flex items-center justify-center gap-2"
        >
          {updateStatus.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              Lanjut ke: {STATUS_LABELS[nextStatus]}
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>
      )}

      {/* Items */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-white">Item & Biaya</h3>
          {['diagnosa', 'pengerjaan'].includes(order.status) && (
            <button
              onClick={() => setShowAddItem(!showAddItem)}
              className="flex items-center gap-1.5 text-xs font-semibold text-brand-400 hover:text-brand-300 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Item
            </button>
          )}
        </div>

        {/* Add item form */}
        {showAddItem && (
          <div className="glass-light rounded-xl p-4 mb-4 space-y-3 border border-brand-500/20">
            <p className="text-sm font-semibold text-brand-400">Item Baru (akan notif ke customer)</p>
            <input
              placeholder="Nama item / sparepart"
              value={newItem.item_name}
              onChange={(e) => setNewItem((f) => ({ ...f, item_name: e.target.value }))}
              className="w-full glass rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 border border-white/10 outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newItem.item_type}
                onChange={(e) => setNewItem((f) => ({ ...f, item_type: e.target.value as ItemType }))}
                className="glass rounded-lg px-3 py-2 text-sm text-white border border-white/10 outline-none"
              >
                <option value="sparepart">Sparepart</option>
                <option value="jasa">Jasa</option>
              </select>
              <input
                type="number" min={1} placeholder="Qty"
                value={newItem.quantity}
                onChange={(e) => setNewItem((f) => ({ ...f, quantity: +e.target.value }))}
                className="glass rounded-lg px-3 py-2 text-sm text-white border border-white/10 outline-none"
              />
            </div>
            <input
              type="number" min={0} placeholder="Harga satuan (Rp)"
              value={newItem.unit_price || ''}
              onChange={(e) => setNewItem((f) => ({ ...f, unit_price: +e.target.value }))}
              className="w-full glass rounded-lg px-3 py-2 text-sm text-white border border-white/10 outline-none"
            />
            <div className="flex gap-2">
              <button
                onClick={() => addItem.mutate()}
                disabled={!newItem.item_name || newItem.unit_price <= 0 || addItem.isPending}
                className="flex-1 py-2 rounded-xl bg-brand-500 text-white text-sm font-semibold disabled:opacity-50 transition-opacity"
              >
                {addItem.isPending ? 'Mengirim...' : 'Kirim & Notif Customer'}
              </button>
              <button onClick={() => setShowAddItem(false)} className="px-4 py-2 rounded-xl glass-light text-slate-400 text-sm">
                Batal
              </button>
            </div>
          </div>
        )}

        {items.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada item ditambahkan</p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-white font-medium">{item.item_name}</p>
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                      item.approval_status === 'approved' ? 'bg-green-500/20 text-green-400' :
                      item.approval_status === 'pending'  ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {item.approval_status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 capitalize">{item.item_type} × {item.quantity}</p>
                </div>
                <span className="text-sm font-semibold text-white">{formatRupiah(item.total_price)}</span>
              </div>
            ))}
            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="font-bold text-white">Total Disetujui</span>
              <span className="text-base font-extrabold gradient-text">
                {formatRupiah(items.filter(i => i.approval_status === 'approved').reduce((s, i) => s + i.total_price, 0))}
              </span>
            </div>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-600 text-center">Dibuat: {formatDate(order.created_at)}</p>
    </div>
  )
}
