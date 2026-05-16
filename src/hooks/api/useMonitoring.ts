import { useQuery } from '@tanstack/react-query'
import { monitoringApi } from '@/api/requests'

export const useActiveTrips = () => {
  return useQuery({
    queryKey: ['monitoring', 'active'],
    queryFn: monitoringApi.getActiveTrips,
    refetchInterval: 30000, // Обновляем каждые 30 секунд
  })
}

export const useMonitoringStats = () => {
  return useQuery({
    queryKey: ['monitoring', 'stats'],
    queryFn: monitoringApi.getStats,
    refetchInterval: 60000, // Обновляем каждую минуту
  })
}

export const useTripLocation = (tripId: string) => {
  return useQuery({
    queryKey: ['monitoring', 'location', tripId],
    queryFn: () => monitoringApi.getTripLocation(tripId),
    enabled: !!tripId,
    refetchInterval: 10000, // Обновляем каждые 10 секунд
  })
}
