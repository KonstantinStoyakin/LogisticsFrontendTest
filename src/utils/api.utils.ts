import { AxiosError } from 'axios'
import { ApiError, ValidationError } from '@/types/api'

export const extractApiError = (error: unknown): ApiError => {
  if (error instanceof AxiosError && error.response?.data) {
    return error.response.data as ApiError
  }
  
  return {
    message: error instanceof Error ? error.message : 'Неизвестная ошибка',
    code: 'UNKNOWN_ERROR',
    status: 500,
    timestamp: new Date().toISOString()
  }
}

export const getValidationErrors = (error: unknown): ValidationError[] => {
  const apiError = extractApiError(error)
  return apiError.errors || []
}

export const getFieldError = (error: unknown, fieldName: string): string | undefined => {
  const errors = getValidationErrors(error)
  const fieldError = errors.find(e => e.field === fieldName)
  return fieldError?.message
}

export const isNetworkError = (error: unknown): boolean => {
  if (error instanceof AxiosError) {
    return !error.response || error.code === 'ECONNABORTED'
  }
  return false
}

export const isAuthError = (error: unknown): boolean => {
  if (error instanceof AxiosError) {
    return error.response?.status === 401
  }
  return false
}
