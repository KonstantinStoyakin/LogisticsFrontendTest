import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { tripsApi } from '@/api/requests'
import { Trip } from '@/types'
import toast from 'react-hot-toast'

export const useTrips = (params?: any) => {
  return useQuery({
    queryKey: ['trips', params],
    queryFn: () => tripsApi.getAll(params),
  })
}

export const useTrip = (id: string) => {
  return useQuery({
    queryKey: ['trips', id],
    queryFn: () => tripsApi.getById(id),
    enabled: !!id,
  })
}

export const useCreateTrip = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: tripsApi.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['trips'] })
      toast.success(`Рейс ${data.id} создан`)
    },
    onError: () => {
      toast.error('Ошибка при создании рейса')
    },
  })
}

export const useUpdateTrip = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Trip> }) => 
      tripsApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['trips', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['trips'] })
    },
  })
}

export const useDeleteTrip = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: tripsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] })
      toast.success('Рейс удален')
    },
  })
}

export const useTripActions = () => {
  const queryClient = useQueryClient()

  const loadPallet = useMutation({
    mutationFn: ({ tripId, palletId }: { tripId: string; palletId: string }) => 
      tripsApi.loadPallet(tripId, palletId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['trips', variables.tripId] })
      queryClient.invalidateQueries({ queryKey: ['trips'] })
    },
  })

  const unloadPallet = useMutation({
    mutationFn: ({ tripId, palletId }: { tripId: string; palletId: string }) => 
      tripsApi.unloadPallet(tripId, palletId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['trips', variables.tripId] })
    },
  })

  const startLoading = useMutation({
    mutationFn: (tripId: string) => tripsApi.startLoading(tripId),
    onSuccess: (_, tripId) => {
      queryClient.invalidateQueries({ queryKey: ['trips', tripId] })
    },
  })

  const completeLoading = useMutation({
    mutationFn: (tripId: string) => tripsApi.completeLoading(tripId),
    onSuccess: (_, tripId) => {
      queryClient.invalidateQueries({ queryKey: ['trips', tripId] })
    },
  })

  return { loadPallet, unloadPallet, startLoading, completeLoading }
}
