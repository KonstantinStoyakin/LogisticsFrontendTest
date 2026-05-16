import apiClient from '../client'
import { API_CONFIG } from '../config/api.config'
import { Vehicle } from '@/types'

export const vehiclesApi = {
  getAll: async (): Promise<Vehicle[]> => {
    return apiClient.get(API_CONFIG.endpoints.vehicles.base)
  },

  getAvailable: async (): Promise<Vehicle[]> => {
    return apiClient.get(`${API_CONFIG.endpoints.vehicles.base}/available`)
  },

  getById: async (id: string): Promise<Vehicle> => {
    return apiClient.get(API_CONFIG.endpoints.vehicles.byId(id))
  },

  create: async (data: Partial<Vehicle>): Promise<Vehicle> => {
    return apiClient.post(API_CONFIG.endpoints.vehicles.base, data)
  },

  update: async (id: string, data: Partial<Vehicle>): Promise<Vehicle> => {
    return apiClient.put(API_CONFIG.endpoints.vehicles.byId(id), data)
  },

  delete: async (id: string): Promise<void> => {
    return apiClient.delete(API_CONFIG.endpoints.vehicles.byId(id))
  },
}
