import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { locationsApi } from '@/api/requests'
import { Location } from '@/types'
import toast from 'react-hot-toast'

export const useLocations = () => {
  return useQuery({
    queryKey: ['locations'],
    queryFn: locationsApi.getAll,
  })
}

export const useCreateLocation = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: locationsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] })
      toast.success('Локация добавлена')
    },
  })
}

export const useUpdateLocation = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Location> }) => 
      locationsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] })
      toast.success('Локация обновлена')
    },
  })
}

export const useDeleteLocation = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: locationsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] })
      toast.success('Локация удалена')
    },
  })
}
