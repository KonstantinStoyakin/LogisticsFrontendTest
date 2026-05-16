import apiClient from '../client'
import { API_CONFIG } from '../config/api.config'
import { WarehousePallet, PalletItem } from '@/types'

export const warehouseApi = {
  getPallets: async (): Promise<WarehousePallet[]> => {
    return apiClient.get(API_CONFIG.endpoints.warehouse.pallets)
  },

  getPalletById: async (id: string): Promise<WarehousePallet> => {
    return apiClient.get(API_CONFIG.endpoints.warehouse.palletById(id))
  },

  createPallet: async (data: Partial<WarehousePallet>): Promise<WarehousePallet> => {
    return apiClient.post(API_CONFIG.endpoints.warehouse.pallets, data)
  },

  updatePallet: async (id: string, data: Partial<WarehousePallet>): Promise<WarehousePallet> => {
    return apiClient.put(API_CONFIG.endpoints.warehouse.palletById(id), data)
  },

  deletePallet: async (id: string): Promise<void> => {
    return apiClient.delete(API_CONFIG.endpoints.warehouse.palletById(id))
  },

  addItem: async (palletId: string, item: Partial<PalletItem>): Promise<WarehousePallet> => {
    return apiClient.post(API_CONFIG.endpoints.warehouse.addItem(palletId), item)
  },

  removeItem: async (palletId: string, itemId: string): Promise<WarehousePallet> => {
    return apiClient.delete(API_CONFIG.endpoints.warehouse.removeItem(palletId, itemId))
  },

  printPallet: async (palletId: string): Promise<string> => {
    return apiClient.post(API_CONFIG.endpoints.warehouse.print(palletId))
  },

  getPalletsByDestination: async (locationId: string): Promise<WarehousePallet[]> => {
    return apiClient.get(`${API_CONFIG.endpoints.warehouse.pallets}/by-destination/${locationId}`)
  },
}
