// src/hooks/useOfflineSync.ts
import { useEffect } from 'react'
import { useOfflineStore } from '@/store/offlineStore'
import { apiClient } from '@/api/client'
import toast from 'react-hot-toast'

export const useOfflineSync = () => {
  const { mutations, removeMutation, setIsOnline } = useOfflineStore()

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      toast.success('Соединение восстановлено. Синхронизация...')
      syncMutations()
    }

    const handleOffline = () => {
      setIsOnline(false)
      toast.error('Потеряно соединение. Изменения будут сохранены локально')
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [setIsOnline])

  const syncMutations = async () => {
    if (mutations.length === 0) return

    const sortedMutations = [...mutations].sort((a, b) => a.timestamp - b.timestamp)

    for (const mutation of sortedMutations) {
      try {
        await apiClient.post('/sync', mutation)
        removeMutation(mutation.id)
      } catch (error) {
        console.error('Failed to sync mutation:', mutation, error)
      }
    }

    if (mutations.length === 0) {
      toast.success('Все данные синхронизированы')
    }
  }

  return { syncMutations, hasPendingMutations: mutations.length > 0 }
}
