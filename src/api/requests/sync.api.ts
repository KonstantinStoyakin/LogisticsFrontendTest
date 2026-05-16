import apiClient from '../client'
import { API_CONFIG } from '../config/api.config'
import { OfflineMutation } from '@/types'

export const syncApi = {
  syncBatch: async (mutations: OfflineMutation[]): Promise<void> => {
    return apiClient.post(API_CONFIG.endpoints.sync.batch, { mutations })
  },

  syncSingle: async (mutation: OfflineMutation): Promise<void> => {
    return apiClient.post('/sync', mutation)
  },

  getSyncStatus: async (): Promise<{ pending: number; lastSync: string }> => {
    return apiClient.get(API_CONFIG.endpoints.sync.status)
  },
}
