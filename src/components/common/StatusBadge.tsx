// src/components/common/StatusBadge.tsx
import { StatusBadgeProps } from '@/types'

const statusConfig = {
  success: {
    bg: 'bg-green-50',
    text: 'text-green-700',
    dot: 'bg-green-500'
  },
  warning: {
    bg: 'bg-yellow-50',
    text: 'text-yellow-700',
    dot: 'bg-yellow-500'
  },
  error: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    dot: 'bg-red-500'
  },
  info: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    dot: 'bg-blue-500'
  }
}

const StatusBadge = ({ status, type = 'info', children }: StatusBadgeProps) => {
  const config = statusConfig[type]
  
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot} mr-2`}></span>
      {children || status}
    </span>
  )
}

export default StatusBadge