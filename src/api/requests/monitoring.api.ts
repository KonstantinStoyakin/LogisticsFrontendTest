import apiClient from '../client'
import { API_CONFIG } from '../config/api.config'
import { Trip } from '@/types'

export const monitoringApi = {
  getActiveTrips: async (): Promise<Trip[]> => {
    return apiClient.get(API_CONFIG.endpoints.monitoring.active)
  },

  getTripLocation: async (tripId: string): Promise<{ lat: number; lng: number }> => {
    return apiClient.get(API_CONFIG.endpoints.monitoring.location(tripId))
  },

  getStats: async (): Promise<any> => {
    return apiClient.get(API_CONFIG.endpoints.monitoring.stats)
  },

  updateLocation: async (tripId: string, location: { lat: number; lng: number }): Promise<void> => {
    return apiClient.post(API_CONFIG.endpoints.monitoring.location(tripId), location)
  },
}
