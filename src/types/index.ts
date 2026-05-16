// src/types/index.ts
export type UserRole = 'driver' | 'admin' | 'warehouse' // Добавляем роль склада
export type TripStatus = 'loading' | 'in_transit' | 'unloading' | 'completed'
export type CargoType = 'pallet' | 'box' | 'bale'
export type Priority = 'red' | 'yellow' | 'green' // Приоритеты

export interface User {
  id: string
  fullName: string
  role: UserRole
  status: 'online' | 'offline'
}

// Справочник цен
export interface PriceReference {
  id: string
  name: string
  type: 'fuel' | 'toll' | 'other'
  value: number
  unit: string
  description?: string
  updatedAt: string
}

// Справочник товаров (номенклатура)
export interface Product {
  id: string
  name: string
  sku: string // Артикул
  unit: string // Единица измерения (шт, кг, упаковка, коробка и т.д.)
  weight: number // Вес одной единицы в кг
  dimensions: Dimensions // Размеры одной единицы
  price?: number
  category?: string
  createdAt: string
}

// Элемент в составе паллета
export interface PalletItem {
  productId: string
  productName: string
  quantity: number
  unit: string
  weight: number // Общий вес позиции
}

// Паллет на складе
export interface WarehousePallet {
  id: string
  number: string // Номер паллета
  name: string // Название (Паллет 1, Паллет 2...)
  items: PalletItem[] // Состав паллета
  totalWeight: number // Общий вес
  totalVolume: number // Общий объем
  dimensions: Dimensions
  priority: Priority // Приоритет отправки
  deadline?: string // Крайний срок отправки
  destinationLocationId: string // Куда едет
  status: 'pending' | 'selected' | 'loaded' | 'delivered'
  createdAt: string
  printedAt?: string // Когда распечатали
  selectedForTrip?: string // ID рейса, для которого выбран
}

export interface Location {
  id: string
  city: string
  address: string
  createdAt: string
}

export interface Dimensions {
  length: number
  width: number
  height: number
}

export interface CargoItem {
  id: string
  name: string
  quantity: number
  unit: string
  piecesPerBox?: number
}

export interface PalletPlace {
  id: string
  type: CargoType
  name: string
  weight: number
  dimensions: Dimensions
  volume: number
  items: CargoItem[]
  destinationLocationId: string
  isLoaded: boolean
  isDelivered: boolean
  baleNumber?: string
  warehousePalletId?: string // Связь с паллетом со склада
}

export interface Vehicle {
  id: string
  brand: string
  model: string
  licensePlate: string
  maxWeight: number
  maxVolume: number
  fuelConsumption: number
  status: 'free' | 'busy' | 'maintenance'
  createdAt: string
}

export interface Route {
  id: string
  loadingLocationId: string
  destinationLocationIds: string[]
  distance: number
  fuelPrice: number
  tollCost: number
}

export interface CostEstimate {
  fuelCost: number
  tollCost: number
  totalCost: number
  distance: number
  fuelConsumed: number
  fuelPrice: number
}

export interface Trip {
  id: string
  route: Route
  vehicle: Vehicle
  driverId: string
  pallets: PalletPlace[]
  status: TripStatus
  createdAt: string
  startedAt?: string
  completedAt?: string
  currentStopIndex: number
  stops: TripStop[]
  costEstimate?: CostEstimate
}

export interface TripStop {
  locationId: string
  status: 'pending' | 'arrived' | 'completed'
  arrivedAt?: string
  completedAt?: string
  palletsToDeliver: string[]
  palletsDelivered: string[]
}

export interface OfflineMutation {
  id: string
  type: 'LOAD_PALLET' | 'UNLOAD_PALLET' | 'UPDATE_STATUS' | 'START_TRIP' | 'COMPLETE_STOP' | 'ARRIVE_AT_STOP' | 'UPDATE_LOCATION'
  payload: any
  timestamp: number
  tripId: string
}

// Component props types
export interface ChildrenProps {
  children: React.ReactNode
}

export interface ClassNameProps {
  className?: string
}

export interface StatusBadgeProps {
  status: string
  type?: 'success' | 'warning' | 'error' | 'info'
  children?: React.ReactNode
}

export interface CardProps extends ClassNameProps {
  title?: string
  children: React.ReactNode
  action?: React.ReactNode
}

// В src/types/index.ts добавить:
export interface CityCoordinate {
  city: string
  lat: number
  lng: number
}

// Координаты для карты (приблизительные позиции на плоскости)
export const cityPositions: Record<string, { x: number; y: number }> = {
  'Москва': { x: 150, y: 200 },
  'Санкт-Петербург': { x: 100, y: 100 },
  'Тула': { x: 250, y: 280 },
  'Орел': { x: 350, y: 350 },
  'Елец': { x: 450, y: 380 },
  'Калуга': { x: 230, y: 250 },
  'Рязань': { x: 320, y: 240 },
  'Тверь': { x: 150, y: 150 },
  'Воронеж': { x: 420, y: 450 },
  'Липецк': { x: 400, y: 400 },
  'Великий Новгород': { x: 100, y: 80 },
  'Нижний Новгород': { x: 450, y: 200 },
  'Казань': { x: 550, y: 250 },
  'Чебоксары': { x: 520, y: 220 },
}
// Дополнительные типы для API
export interface ApiResponse<T> {
  data: T
  message?: string
  timestamp: string
  status: number
}

export interface PaginatedResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
  first: boolean
  last: boolean
  empty: boolean
}

export interface RouteCalculationResult {
  distance: number
  duration: number
  polyline: string
  tollCost: number
}
