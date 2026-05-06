import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/config/supabase'
import { useAuthStore } from '@/stores/authStore'
import { StatusBadge } from '@/components/common/StatusBadge'
import { formatRupiah, formatDateShort } from '@/lib/utils'
import { Loader2, ChevronRight, LayoutDashboard, Clock, TrendingUp, DollarSign, CheckCircle2 } from 'lucide-react'
import type { ServiceOrder, OrderStatus } from '@/types'

export default function WorkshopDashboard() {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['workshop-orders', user?.id],
    enabled: !!user,
    queryFn: async () => {
      // Get the workshop owned by this user
      const { data: workshop } = await supabase
        .from('workshops')
        .select('id')
        .eq('owner_id', user!.id)
        .single()

      if (!workshop) return []

      const { data, error } = await supabase
        .from('service_orders')
        .select('*, customer:profiles!customer_id(full_name,phone), vehicle:vehicles(*)')
        .eq('workshop_id', workshop.id)
        .not('status', 'in', '("selesai","dibatalkan")')
        .order('created_at', { ascending: false })

      if (error) throw error
      return (data ?? []) as ServiceOrder[]
    },
  })

  const { data: dailyStats = { revenue: 0, completed: 0 } } = useQuery({
    queryKey: ['workshop-daily-stats', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data: workshop } = await supabase
        .from('workshops')
        .select('id')
        .eq('owner_id', user!.id)
        .single()

      if (!workshop) return { revenue: 0, completed: 0 }

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const { data, error } = await supabase
        .from('service_orders')
        .select('total_cost')
        .eq('workshop_id', workshop.id)
        .eq('status', 'selesai')
        .gte('updated_at', today.toISOString())

      if (error) throw error

      const completed = data?.length || 0
      const revenue = data?.reduce((sum, order) => sum + (order.total_cost || 0), 0) || 0

      return { revenue, completed }
    }
  })

  const statCards = [
    {
      label: 'Order Aktif',
      value: orders.length,
      icon: Clock,
      gradient: 'linear-gradient(135deg, #6366f1 0%, #818cf8 100%)',
      shadow: 'rgba(99,102,241,0.35)',
    },
    {
      label: 'Menunggu Approval',
      value: orders.filter(o => o.status === 'menunggu_approval').length,
      icon: TrendingUp,
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
      shadow: 'rgba(245,158,11,0.35)',
    },
    {
      label: 'Pendapatan Hari Ini',
      value: formatRupiah(dailyStats.revenue),
      icon: DollarSign,
      gradient: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
      shadow: 'rgba(16,185,129,0.35)',
    },
    {
      label: 'Selesai Hari Ini',
      value: dailyStats.completed,
      icon: CheckCircle2,
      gradient: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
      shadow: 'rgba(59,130,246,0.35)',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {statCards.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl p-4 text-center"
            style={{ background: s.gradient, boxShadow: `0 8px 24px ${s.shadow}` }}
          >
            <s.icon className="w-5 h-5 mx-auto mb-2" style={{ color: 'rgba(255,255,255,0.85)' }} />
            <p className="text-2xl font-extrabold" style={{ color: '#ffffff' }}>{s.value}</p>
            <p className="text-[10px] mt-1 leading-tight" style={{ color: 'rgba(255,255,255,0.75)' }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Order queue */}
      <div>
        <h2 className="font-bold text-white mb-3">Order Masuk Hari Ini</h2>
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
          </div>
        ) : orders.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center">
            <p className="text-slate-500 text-sm">Belum ada order aktif</p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <button
                key={o.id}
                onClick={() => navigate(`/dashboard/order/${o.id}`)}
                className="w-full glass card-hover rounded-2xl p-4 text-left group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-white">{o.customer?.full_name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {o.vehicle?.brand} {o.vehicle?.model} • {o.vehicle?.plate_no}
                    </p>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-1">{o.complaint ?? 'Tidak ada keluhan spesifik'}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <StatusBadge status={o.status as OrderStatus} />
                      <span className="text-xs text-slate-600">{formatDateShort(o.created_at)}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-white text-sm">{formatRupiah(o.total_cost)}</p>
                    <ChevronRight className="w-4 h-4 text-slate-600 ml-auto mt-2 group-hover:text-brand-400 transition-colors" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
