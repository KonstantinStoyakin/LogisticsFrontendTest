import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { vehiclesApi } from '@/api/requests'
import { Vehicle } from '@/types'
import toast from 'react-hot-toast'

export const useVehicles = () => {
  return useQuery({
    queryKey: ['vehicles'],
    queryFn: vehiclesApi.getAll,
  })
}

export const useAvailableVehicles = () => {
  return useQuery({
    queryKey: ['vehicles', 'available'],
    queryFn: vehiclesApi.getAvailable,
  })
}

export const useCreateVehicle = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: vehiclesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] })
      toast.success('Транспорт добавлен')
    },
    onError: () => {
      toast.error('Ошибка при добавлении транспорта')
    },
  })
}

export const useUpdateVehicle = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Vehicle> }) => 
      vehiclesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] })
      toast.success('Транспорт обновлен')
    },
  })
}

export const useDeleteVehicle = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: vehiclesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] })
      toast.success('Транспорт удален')
    },
  })
}
