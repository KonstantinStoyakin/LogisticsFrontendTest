import apiClient from '../client'
import { API_CONFIG } from '../config/api.config'
import { User } from '@/types'

export const driversApi = {
  getAll: async (): Promise<User[]> => {
    return apiClient.get(API_CONFIG.endpoints.drivers.base)
  },

  getById: async (id: string): Promise<User> => {
    return apiClient.get(API_CONFIG.endpoints.drivers.byId(id))
  },

  getAvailable: async (): Promise<User[]> => {
    return apiClient.get(`${API_CONFIG.endpoints.drivers.base}/available`)
  },

  getActiveTrips: async (id: string): Promise<any> => {
    return apiClient.get(API_CONFIG.endpoints.drivers.activeTrips(id))
  },
}
