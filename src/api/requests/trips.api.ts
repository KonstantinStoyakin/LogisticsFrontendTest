import apiClient from '../client'
import { API_CONFIG } from '../config/api.config'
import { Trip, TripStop, PalletPlace } from '@/types'

export const tripsApi = {
  getAll: async (params?: any): Promise<Trip[]> => {
    return apiClient.get(API_CONFIG.endpoints.trips.base, { params })
  },

  getById: async (id: string): Promise<Trip> => {
    return apiClient.get(API_CONFIG.endpoints.trips.byId(id))
  },

  create: async (data: Partial<Trip>): Promise<Trip> => {
    return apiClient.post(API_CONFIG.endpoints.trips.base, data)
  },

  update: async (id: string, data: Partial<Trip>): Promise<Trip> => {
    return apiClient.put(API_CONFIG.endpoints.trips.byId(id), data)
  },

  delete: async (id: string): Promise<void> => {
    return apiClient.delete(API_CONFIG.endpoints.trips.byId(id))
  },

  startLoading: async (id: string): Promise<Trip> => {
    return apiClient.post(API_CONFIG.endpoints.trips.startLoading(id))
  },

  completeLoading: async (id: string): Promise<Trip> => {
    return apiClient.post(API_CONFIG.endpoints.trips.completeLoading(id))
  },

  startTrip: async (id: string): Promise<Trip> => {
    return apiClient.post(`${API_CONFIG.endpoints.trips.byId(id)}/start`)
  },

  completeTrip: async (id: string): Promise<Trip> => {
    return apiClient.post(`${API_CONFIG.endpoints.trips.byId(id)}/complete`)
  },

  getStops: async (tripId: string): Promise<TripStop[]> => {
    return apiClient.get(API_CONFIG.endpoints.trips.stops(tripId))
  },

  updateStop: async (tripId: string, stopId: string, data: Partial<TripStop>): Promise<TripStop> => {
    return apiClient.put(API_CONFIG.endpoints.trips.stopById(tripId, stopId), data)
  },

  arriveAtStop: async (tripId: string, stopId: string): Promise<TripStop> => {
    return apiClient.post(`${API_CONFIG.endpoints.trips.stopById(tripId, stopId)}/arrive`)
  },

  completeStop: async (tripId: string, stopId: string): Promise<TripStop> => {
    return apiClient.post(`${API_CONFIG.endpoints.trips.stopById(tripId, stopId)}/complete`)
  },

  loadPallet: async (tripId: string, palletId: string): Promise<void> => {
    return apiClient.post(API_CONFIG.endpoints.trips.loadPallet(tripId, palletId))
  },

  unloadPallet: async (tripId: string, palletId: string): Promise<void> => {
    return apiClient.post(API_CONFIG.endpoints.trips.unloadPallet(tripId, palletId))
  },

  getPallets: async (tripId: string): Promise<PalletPlace[]> => {
    return apiClient.get(API_CONFIG.endpoints.trips.pallets(tripId))
  },
}
