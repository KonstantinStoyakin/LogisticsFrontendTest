// src/components/common/OfflineIndicator.tsx
import { useOfflineStore } from '@/store/offlineStore'
import { WifiOff, RefreshCw } from 'lucide-react'

const OfflineIndicator = () => {
  const { mutations, isOnline } = useOfflineStore()

  if (isOnline && mutations.length === 0) return null

  return (
    <div className="fixed bottom-20 md:bottom-4 right-4 left-4 md:left-auto md:w-80 bg-yellow-50 border border-yellow-200 rounded-xl shadow-lg p-4 z-50">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <WifiOff className="h-5 w-5 text-yellow-600" />
          <span className="font-medium text-yellow-800">Офлайн-режим</span>
        </div>
        {mutations.length > 0 && (
          <div className="flex items-center space-x-1 text-sm text-yellow-700">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>{mutations.length}</span>
          </div>
        )}
      </div>
      {mutations.length > 0 && (
        <p className="text-sm text-yellow-700 mt-2">
          Ожидают синхронизации: {mutations.length}
        </p>
      )}
    </div>
  )
}

export default OfflineIndicator