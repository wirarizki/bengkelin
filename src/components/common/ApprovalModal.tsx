import { CheckCircle, XCircle, AlertTriangle, Wrench } from 'lucide-react'
import { formatRupiah } from '@/lib/utils'
import type { ServiceItem } from '@/types'

interface ApprovalModalProps {
  items: ServiceItem[]
  onApprove: (id: string) => Promise<void>
  onReject: (id: string) => Promise<void>
  onClose?: () => void
}

export function ApprovalModal({ items, onApprove, onReject, onClose }: ApprovalModalProps) {
  if (items.length === 0) return null

  const totalPending = items.reduce((sum, i) => sum + i.total_price, 0)

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md glass rounded-2xl p-6 border border-yellow-500/30 shadow-2xl shadow-yellow-500/10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center text-yellow-400">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white">Penambahan Biaya</h3>
            <p className="text-xs text-slate-400">Mekanik membutuhkan persetujuan Anda</p>
          </div>
        </div>

        {/* Items */}
        <div className="space-y-3 mb-5 max-h-64 overflow-y-auto pr-1">
          {items.map((item) => (
            <div
              key={item.id}
              className="glass-light rounded-xl p-4 border border-white/5"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-white text-sm">{item.item_name}</p>
                    <p className="text-xs text-slate-500 capitalize">
                      {item.item_type} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="text-brand-400 font-bold text-sm shrink-0">
                  {formatRupiah(item.total_price)}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => onApprove(item.id)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white text-xs font-semibold transition-colors"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  Setujui
                </button>
                <button
                  onClick={() => onReject(item.id)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-900/60 hover:bg-red-800 text-red-300 text-xs font-semibold transition-colors border border-red-800/50"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Tolak
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <span className="text-sm text-slate-400">Total Penambahan</span>
          <span className="text-lg font-bold text-yellow-400">{formatRupiah(totalPending)}</span>
        </div>
      </div>
    </div>
  )
}
