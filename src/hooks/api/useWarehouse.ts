import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { warehouseApi } from '@/api/requests'
import { PalletItem } from '@/types'
import toast from 'react-hot-toast'

export const useWarehousePallets = () => {
  return useQuery({
    queryKey: ['warehouse', 'pallets'],
    queryFn: warehouseApi.getPallets,
  })
}

export const useCreatePallet = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: warehouseApi.createPallet,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouse', 'pallets'] })
      toast.success('Паллет создан')
    },
  })
}

export const useAddItemToPallet = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ palletId, item }: { palletId: string; item: Partial<PalletItem> }) => 
      warehouseApi.addItem(palletId, item),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouse', 'pallets'] })
      toast.success('Товар добавлен в паллет')
    },
  })
}

export const usePrintPallet = () => {
  return useMutation({
    mutationFn: warehouseApi.printPallet,
    onSuccess: () => {
      toast.success('Паллетный лист отправлен на печать')
    },
  })
}
