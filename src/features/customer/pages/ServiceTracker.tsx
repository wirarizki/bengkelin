import { useParams } from 'react-router-dom'
import { useServiceTracking } from '@/hooks/useServiceTracking'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ApprovalModal } from '@/components/common/ApprovalModal'
import { formatRupiah, formatDate, STATUS_STEPS, STATUS_LABELS } from '@/lib/utils'
import { Loader2, CheckCircle, Clock, Wrench, Car, AlertTriangle } from 'lucide-react'
import type { OrderStatus } from '@/types'
import { cn } from '@/lib/utils'

export default function ServiceTracker() {
  const { orderId } = useParams<{ orderId: string }>()
  const { order, serviceItems, pendingItems, isLoading, error, respondToItem } =
    useServiceTracking(orderId)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="px-4 pt-8 text-center">
        <p className="text-red-400 text-sm">{error ?? 'Order tidak ditemukan'}</p>
      </div>
    )
  }

  const currentStep = STATUS_STEPS.indexOf(order.status as OrderStatus)
  const approvedItems = serviceItems.filter((i) => i.approval_status === 'approved')

  const handleApprove = async (id: string) => {
    await respondToItem(id, 'approved')
  }
  const handleReject = async (id: string) => {
    await respondToItem(id, 'rejected')
  }

  return (
    <div className="px-4 pt-5 pb-6 space-y-5">
      {/* Approval modal - auto-shows when mechanic adds items */}
      {pendingItems.length > 0 && (
        <ApprovalModal
          items={pendingItems}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}

      {/* Order header */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-xs text-slate-500 mb-1">ID Order</p>
            <p className="font-mono text-xs text-slate-400">{order.id.slice(0, 8)}...</p>
          </div>
          <StatusBadge status={order.status as OrderStatus} />
        </div>
        <h2 className="font-bold text-white text-lg">{order.workshop?.name ?? 'Bengkel'}</h2>
        <p className="text-sm text-slate-400 mt-1">{order.workshop?.address}</p>
        {order.vehicle && (
          <div className="flex items-center gap-2 mt-3 text-sm text-slate-400">
            <Car className="w-4 h-4 text-brand-400" />
            <span>{order.vehicle.brand} {order.vehicle.model} • {order.vehicle.plate_no}</span>
          </div>
        )}
      </div>

      {/* Progress timeline */}
      <div className="glass rounded-2xl p-5">
        <h3 className="font-bold text-white mb-5">Progres Pengerjaan</h3>
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-slate-800" />
          <div
            className="absolute left-4 top-4 w-0.5 bg-gradient-to-b from-brand-500 to-brand-400 transition-all duration-700"
            style={{
              height: `${Math.max(0, (currentStep / (STATUS_STEPS.length - 1)) * 100)}%`,
            }}
          />

          <div className="space-y-6 relative">
            {STATUS_STEPS.map((step, i) => {
              const done = i < currentStep
              const active = i === currentStep
              return (
                <div key={step} className="flex items-start gap-4 pl-0">
                  <div className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 transition-all',
                    done ? 'bg-brand-500 text-white' :
                    active ? 'bg-brand-500/20 border-2 border-brand-400 text-brand-400' :
                    'bg-slate-800 border border-slate-700 text-slate-600'
                  )}>
                    {done ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : active ? (
                      <Clock className="w-3.5 h-3.5 animate-pulse" />
                    ) : (
                      <span className="text-xs">{i + 1}</span>
                    )}
                  </div>
                  <div className="pt-1">
                    <p className={cn(
                      'font-semibold text-sm',
                      done || active ? 'text-white' : 'text-slate-600'
                    )}>
                      {STATUS_LABELS[step]}
                    </p>
                    {active && (
                      <p className="text-xs text-brand-400 mt-0.5">Sedang berlangsung</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Cost breakdown */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Wrench className="w-4 h-4 text-brand-400" />
          <h3 className="font-bold text-white">Rincian Biaya</h3>
        </div>

        {approvedItems.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada rincian biaya</p>
        ) : (
          <div className="space-y-3">
            {approvedItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white font-medium">{item.item_name}</p>
                  <p className="text-xs text-slate-500 capitalize">
                    {item.item_type} × {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold text-white">
                  {formatRupiah(item.total_price)}
                </span>
              </div>
            ))}

            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="font-bold text-white">Total</span>
              <span className="text-lg font-extrabold gradient-text">
                {formatRupiah(order.total_cost)}
              </span>
            </div>
          </div>
        )}

        {/* Pending indicator */}
        {pendingItems.length > 0 && (
          <div className="mt-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-3">
            <p className="text-yellow-400 text-xs font-semibold flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> {pendingItems.length} item menunggu persetujuan Anda
            </p>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-600 text-center">
        Diperbarui: {formatDate(order.updated_at)}
      </p>
    </div>
  )
}
