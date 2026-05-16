import axios from 'axios'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'
import { mockLogin, mockCheckAuth } from './mockAuth'
import { API_CONFIG } from './config/api.config'

export const apiClient = axios.create({
  baseURL: API_CONFIG.baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: API_CONFIG.timeout,
  withCredentials: API_CONFIG.withCredentials,
})

// Request interceptor
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response.data, // Автоматически извлекаем data
  (error) => {
    if (error.response) {
      const { status, data } = error.response
      const message = data?.message || 'Произошла ошибка'
      
      switch (status) {
        case 401:
          useAuthStore.getState().logout()
          toast.error('Сессия истекла. Пожалуйста, войдите снова')
          window.location.href = '/login'
          break
        case 403:
          toast.error('Доступ запрещен')
          break
        case 404:
          toast.error('Ресурс не найден')
          break
        case 409:
          toast.error(data?.message || 'Конфликт данных')
          break
        case 422:
          toast.error(message)
          break
        case 429:
          toast.error('Слишком много запросов. Попробуйте позже')
          break
        case 500:
          toast.error('Внутренняя ошибка сервера')
          break
        default:
          toast.error(message)
      }
    } else if (error.code === 'ECONNABORTED') {
      toast.error('Превышено время ожидания ответа от сервера')
    } else if (error.message?.includes('Network Error')) {
      toast.error('Сервер недоступен. Проверьте подключение')
    }
    
    return Promise.reject(error)
  }
)

// Auth functions with fallback to mock
export const login = async (login: string, password: string) => {
  try {
    const response = await apiClient.post(API_CONFIG.endpoints.auth.login, { login, password })
    return response
  } catch (error: any) {
    if (error.code === 'ECONNABORTED' || error.message?.includes('Network Error')) {
      console.log('Using mock authentication')
      return mockLogin(login, password)
    }
    throw error
  }
}

export const checkAuth = async () => {
  try {
    const response = await apiClient.get(API_CONFIG.endpoints.auth.me)
    return response
  } catch (error: any) {
    if (error.code === 'ECONNABORTED' || error.message?.includes('Network Error')) {
      console.log('Using mock auth check')
      return mockCheckAuth()
    }
    return null
  }
}

export const logout = async () => {
  try {
    await apiClient.post(API_CONFIG.endpoints.auth.logout)
  } catch (error) {
    console.error('Logout error:', error)
  }
}

export default apiClient
