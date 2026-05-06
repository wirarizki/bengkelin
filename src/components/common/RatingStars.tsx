import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RatingStarsProps {
  rating: number
  max?: number
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
  className?: string
}

export function RatingStars({
  rating,
  max = 5,
  size = 'sm',
  showValue = false,
  className,
}: RatingStarsProps) {
  const sizeClass = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  }

  return (
    <div className={cn('flex items-center gap-0.5', className)}>
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            sizeClass[size],
            i < Math.floor(rating)
              ? 'fill-amber-400 text-amber-400'
              : i < rating
              ? 'fill-amber-400/50 text-amber-400'
              : 'fill-transparent text-slate-600'
          )}
        />
      ))}
      {showValue && (
        <span className="ml-1 text-sm font-semibold text-amber-400">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  )
}
