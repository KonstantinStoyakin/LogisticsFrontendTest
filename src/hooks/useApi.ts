import { useState, useCallback } from 'react'
import toast from 'react-hot-toast'

interface UseApiState<T> {
  data: T | null
  isLoading: boolean
  error: string | null
}

export function useApi<T>() {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    isLoading: false,
    error: null,
  })

  const execute = useCallback(async (
    apiCall: () => Promise<T>,
    options?: {
      onSuccess?: (data: T) => void
      onError?: (error: Error) => void
      successMessage?: string
      errorMessage?: string
    }
  ) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }))
    
    try {
      const data = await apiCall()
      setState({ data, isLoading: false, error: null })
      
      if (options?.successMessage) {
        toast.success(options.successMessage)
      }
      
      options?.onSuccess?.(data)
      return data
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Произошла ошибка'
      setState({ data: null, isLoading: false, error: errorMessage })
      
      if (options?.errorMessage) {
        toast.error(options.errorMessage)
      } else {
        toast.error(errorMessage)
      }
      
      options?.onError?.(error as Error)
      throw error
    }
  }, [])

  return {
    ...state,
    execute,
  }
}
