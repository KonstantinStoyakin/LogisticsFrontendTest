import apiClient from '../client'
import { API_CONFIG } from '../config/api.config'
import { PriceReference } from '@/types'

export const pricesApi = {
  getAll: async (): Promise<PriceReference[]> => {
    return apiClient.get(API_CONFIG.endpoints.prices.base)
  },

  getById: async (id: string): Promise<PriceReference> => {
    return apiClient.get(API_CONFIG.endpoints.prices.byId(id))
  },

  create: async (data: Partial<PriceReference>): Promise<PriceReference> => {
    return apiClient.post(API_CONFIG.endpoints.prices.base, data)
  },

  update: async (id: string, data: Partial<PriceReference>): Promise<PriceReference> => {
    return apiClient.put(API_CONFIG.endpoints.prices.byId(id), data)
  },

  delete: async (id: string): Promise<void> => {
    return apiClient.delete(API_CONFIG.endpoints.prices.byId(id))
  },

  getCurrentFuelPrice: async (): Promise<PriceReference> => {
    return apiClient.get(`${API_CONFIG.endpoints.prices.base}/fuel/current`)
  },
}
