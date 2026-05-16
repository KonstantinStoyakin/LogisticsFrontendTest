import { useOfflineStore } from '@/store/offlineStore'
import { syncApi } from '@/api/requests'
import { OfflineMutation } from '@/types'
import toast from 'react-hot-toast'

class OfflineService {
  private syncInProgress = false
  private syncInterval: NodeJS.Timeout | null = null

  startAutoSync(intervalMs: number = 30000): void {
    this.stopAutoSync()
    this.syncInterval = setInterval(() => {
      this.syncMutations()
    }, intervalMs)
  }

  stopAutoSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
      this.syncInterval = null
    }
  }

  async syncMutations(): Promise<void> {
    if (this.syncInProgress) return
    
    const store = useOfflineStore.getState()
    if (store.mutations.length === 0 || !store.isOnline) return

    this.syncInProgress = true

    try {
      const mutations = [...store.mutations].sort((a, b) => a.timestamp - b.timestamp)
      await syncApi.syncBatch(mutations)
      
      store.clearMutations()
      toast.success('Данные синхронизированы')
    } catch (error) {
      console.error('Sync failed:', error)
      toast.error('Ошибка синхронизации')
    } finally {
      this.syncInProgress = false
    }
  }

  async syncSingleMutation(mutationId: string): Promise<void> {
    const store = useOfflineStore.getState()
    const mutation = store.mutations.find(m => m.id === mutationId)
    if (!mutation) return

    try {
      await syncApi.syncSingle(mutation)
      store.removeMutation(mutationId)
    } catch (error) {
      console.error('Failed to sync mutation:', error)
    }
  }

  addOfflineMutation(mutation: Omit<OfflineMutation, 'id' | 'timestamp'>): void {
    const store = useOfflineStore.getState()
    store.addMutation(mutation)
    
    if (!store.isOnline) {
      toast.success('Действие сохранено локально')
    }
  }
}

export const offlineService = new OfflineService()
