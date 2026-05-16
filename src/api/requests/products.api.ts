import apiClient from '../client'
import { API_CONFIG } from '../config/api.config'
import { Product } from '@/types'

export const productsApi = {
  getAll: async (): Promise<Product[]> => {
    return apiClient.get(API_CONFIG.endpoints.products.base)
  },

  getById: async (id: string): Promise<Product> => {
    return apiClient.get(API_CONFIG.endpoints.products.byId(id))
  },

  create: async (data: Partial<Product>): Promise<Product> => {
    return apiClient.post(API_CONFIG.endpoints.products.base, data)
  },

  update: async (id: string, data: Partial<Product>): Promise<Product> => {
    return apiClient.put(API_CONFIG.endpoints.products.byId(id), data)
  },

  delete: async (id: string): Promise<void> => {
    return apiClient.delete(API_CONFIG.endpoints.products.byId(id))
  },

  search: async (query: string): Promise<Product[]> => {
    return apiClient.get(API_CONFIG.endpoints.products.search, { params: { q: query } })
  },
}
