import apiClient from '../client'
import { API_CONFIG } from '../config/api.config'
import { User } from '@/types'

export const authApi = {
  login: async (login: string, password: string): Promise<{ user: User; token: string }> => {
    return apiClient.post(API_CONFIG.endpoints.auth.login, { login, password })
  },

  logout: async (): Promise<void> => {
    return apiClient.post(API_CONFIG.endpoints.auth.logout)
  },

  checkAuth: async (): Promise<User | null> => {
    return apiClient.get(API_CONFIG.endpoints.auth.me)
  },

  refreshToken: async (): Promise<{ token: string }> => {
    return apiClient.post(API_CONFIG.endpoints.auth.refresh)
  },
}
