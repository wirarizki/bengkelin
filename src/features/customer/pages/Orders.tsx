import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/config/supabase'
import { useAuthStore } from '@/stores/authStore'
import { StatusBadge } from '@/components/common/StatusBadge'
import { formatRupiah, formatDateShort } from '@/lib/utils'
import { Loader2, ChevronRight, ClipboardList } from 'lucide-react'
import type { ServiceOrder, OrderStatus } from '@/types'

export default function CustomerOrders() {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['customer-orders', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('service_orders')
        .select('*, workshop:workshops(name,city), vehicle:vehicles(brand,model,plate_no)')
        .eq('customer_id', user!.id)
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data ?? []) as ServiceOrder[]
    },
  })

  const active = orders.filter((o) => !['selesai', 'dibatalkan'].includes(o.status))
  const history = orders.filter((o) => ['selesai', 'dibatalkan'].includes(o.status))

  return (
    <div className="px-4 pt-5 pb-6 space-y-6">
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <ClipboardList className="w-12 h-12 text-slate-700 mb-4" />
          <p className="font-semibold text-slate-400">Belum ada order</p>
          <p className="text-sm text-slate-600 mt-1">Temukan bengkel dan buat booking pertama Anda!</p>
        </div>
      ) : (
        <>
          {active.length > 0 && (
            <section>
              <h2 className="font-bold text-white mb-3">Order Aktif</h2>
              <div className="space-y-3">
                {active.map((o) => (
                  <OrderCard key={o.id} order={o} onClick={() => navigate(`/app/track/${o.id}`)} />
                ))}
              </div>
            </section>
          )}
          {history.length > 0 && (
            <section>
              <h2 className="font-bold text-white mb-3">Riwayat</h2>
              <div className="space-y-3">
                {history.map((o) => (
                  <OrderCard key={o.id} order={o} onClick={() => navigate(`/app/track/${o.id}`)} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}

function OrderCard({ order, onClick }: { order: ServiceOrder; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full glass card-hover rounded-2xl p-4 text-left group">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="font-bold text-white truncate">{order.workshop?.name}</p>
          <p className="text-xs text-slate-500 mt-0.5">
            {order.vehicle?.brand} {order.vehicle?.model} • {order.vehicle?.plate_no}
          </p>
          <div className="flex items-center gap-3 mt-3">
            <StatusBadge status={order.status as OrderStatus} />
            <span className="text-xs text-slate-600">{formatDateShort(order.created_at)}</span>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="font-bold text-white">{formatRupiah(order.total_cost)}</p>
          <ChevronRight className="w-4 h-4 text-slate-600 ml-auto mt-2 group-hover:text-brand-400 transition-colors" />
        </div>
      </div>
    </button>
  )
}
