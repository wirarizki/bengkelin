import { cn } from '@/lib/utils'
import type { OrderStatus } from '@/types'
import { STATUS_LABELS } from '@/lib/utils'

const statusClass: Record<OrderStatus, string> = {
  antrian:           'status-antrian',
  diagnosa:          'status-diagnosa',
  menunggu_approval: 'status-approval',
  pengerjaan:        'status-pengerjaan',
  qc:                'status-qc',
  selesai:           'status-selesai',
  dibatalkan:        'status-dibatalkan',
}

interface StatusBadgeProps {
  status: OrderStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold',
        statusClass[status],
        className
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {STATUS_LABELS[status]}
    </span>
  )
}
