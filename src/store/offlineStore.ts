// src/store/offlineStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { OfflineMutation } from '@/types'

interface OfflineState {
  mutations: OfflineMutation[]
  isOnline: boolean
  addMutation: (mutation: Omit<OfflineMutation, 'id' | 'timestamp'>) => void
  removeMutation: (id: string) => void
  clearMutations: () => void
  setIsOnline: (status: boolean) => void
}

export const useOfflineStore = create<OfflineState>()(
  persist(
    (set) => ({
      mutations: [],
      isOnline: navigator.onLine,
      addMutation: (mutation) =>
        set((state) => ({
          mutations: [
            ...state.mutations,
            {
              ...mutation,
              id: crypto.randomUUID(),
              timestamp: Date.now(),
            },
          ],
        })),
      removeMutation: (id) =>
        set((state) => ({
          mutations: state.mutations.filter((m) => m.id !== id),
        })),
      clearMutations: () => set({ mutations: [] }),
      setIsOnline: (status) => set({ isOnline: status }),
    }),
    {
      name: 'offline-storage',
    }
  )
)