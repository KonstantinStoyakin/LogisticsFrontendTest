import apiClient from '../client'
import { API_CONFIG } from '../config/api.config'
import { Location } from '@/types'

export const locationsApi = {
  getAll: async (): Promise<Location[]> => {
    return apiClient.get(API_CONFIG.endpoints.locations.base)
  },

  getById: async (id: string): Promise<Location> => {
    return apiClient.get(API_CONFIG.endpoints.locations.byId(id))
  },

  create: async (data: Partial<Location>): Promise<Location> => {
    return apiClient.post(API_CONFIG.endpoints.locations.base, data)
  },

  update: async (id: string, data: Partial<Location>): Promise<Location> => {
    return apiClient.put(API_CONFIG.endpoints.locations.byId(id), data)
  },

  delete: async (id: string): Promise<void> => {
    return apiClient.delete(API_CONFIG.endpoints.locations.byId(id))
  },

  search: async (query: string): Promise<Location[]> => {
    return apiClient.get(`${API_CONFIG.endpoints.locations.base}/search`, { params: { q: query } })
  },
}
