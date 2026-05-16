export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  timeout: 15000,
  withCredentials: true,
  retry: {
    maxRetries: 3,
    retryDelay: 1000,
  },
  endpoints: {
    auth: {
      login: '/auth/login',
      logout: '/auth/logout',
      refresh: '/auth/refresh',
      me: '/auth/me',
    },
    trips: {
      base: '/trips',
      byId: (id: string) => `/trips/${id}`,
      startLoading: (id: string) => `/trips/${id}/start-loading`,
      completeLoading: (id: string) => `/trips/${id}/complete-loading`,
      stops: (tripId: string) => `/trips/${tripId}/stops`,
      stopById: (tripId: string, stopId: string) => `/trips/${tripId}/stops/${stopId}`,
      pallets: (tripId: string) => `/trips/${tripId}/pallets`,
      loadPallet: (tripId: string, palletId: string) => `/trips/${tripId}/pallets/${palletId}/load`,
      unloadPallet: (tripId: string, palletId: string) => `/trips/${tripId}/pallets/${palletId}/unload`,
    },
    vehicles: {
      base: '/vehicles',
      byId: (id: string) => `/vehicles/${id}`,
    },
    locations: {
      base: '/locations',
      byId: (id: string) => `/locations/${id}`,
    },
    products: {
      base: '/products',
      byId: (id: string) => `/products/${id}`,
      search: '/products/search',
    },
    prices: {
      base: '/prices',
      byId: (id: string) => `/prices/${id}`,
    },
    warehouse: {
      pallets: '/warehouse/pallets',
      palletById: (id: string) => `/warehouse/pallets/${id}`,
      addItem: (palletId: string) => `/warehouse/pallets/${palletId}/items`,
      removeItem: (palletId: string, itemId: string) => `/warehouse/pallets/${palletId}/items/${itemId}`,
      print: (palletId: string) => `/warehouse/pallets/${palletId}/print`,
    },
    drivers: {
      base: '/drivers',
      byId: (id: string) => `/drivers/${id}`,
      activeTrips: (id: string) => `/drivers/${id}/active-trips`,
    },
    monitoring: {
      active: '/monitoring/active',
      location: (tripId: string) => `/monitoring/${tripId}/location`,
      stats: '/monitoring/stats',
    },
    sync: {
      batch: '/sync/batch',
      status: '/sync/status',
    },
  },
}
