// src/services/routeService.ts
import { Location } from '@/types'

interface Coordinates {
  lat: number
  lng: number
}

// Моковые координаты городов (в реальном приложении получаем через геокодинг)
const cityCoordinates: Record<string, Coordinates> = {
  'Москва': { lat: 55.7558, lng: 37.6173 },
  'Санкт-Петербург': { lat: 59.9343, lng: 30.3351 },
  'Тула': { lat: 54.1961, lng: 37.6182 },
  'Орел': { lat: 52.9651, lng: 36.0785 },
  'Елец': { lat: 52.6137, lng: 38.5017 },
  'Калуга': { lat: 54.5293, lng: 36.2754 },
  'Рязань': { lat: 54.6297, lng: 39.7415 },
  'Тверь': { lat: 56.8587, lng: 35.9176 },
  'Воронеж': { lat: 51.672, lng: 39.1843 },
  'Липецк': { lat: 52.6032, lng: 39.5709 },
}

// Функция для геокодирования адреса
export const geocodeAddress = async (city: string): Promise<Coordinates> => {
  const coords = cityCoordinates[city]
  if (coords) {
    return coords
  }
  
  // Если город не найден, возвращаем координаты по умолчанию
  return { lat: 55.7558, lng: 37.6173 }
}

// Функция для расчета маршрута
export const calculateRoute = async (
  locations: Location[]
): Promise<{
  distance: number
  duration: number
  polyline: string
  tollCost: number
}> => {
  let totalDistance = 0
  
  for (let i = 0; i < locations.length - 1; i++) {
    const from = locations[i]
    const to = locations[i + 1]
    
    const fromCoords = await geocodeAddress(from.city)
    const toCoords = await geocodeAddress(to.city)
    
    // Расчет расстояния по формуле гаверсинуса
    const distance = calculateDistance(fromCoords, toCoords)
    totalDistance += distance
  }
  
  // Примерная стоимость платных дорог
  const tollCost = Math.round(totalDistance / 1000 * 0.5)
  
  return {
    distance: totalDistance,
    duration: Math.round(totalDistance / 1000 * 60),
    polyline: '',
    tollCost
  }
}

// Функция расчета расстояния между двумя точками (формула гаверсинуса)
const calculateDistance = (from: Coordinates, to: Coordinates): number => {
  const R = 6371e3 // Радиус Земли в метрах
  const φ1 = from.lat * Math.PI / 180
  const φ2 = to.lat * Math.PI / 180
  const Δφ = (to.lat - from.lat) * Math.PI / 180
  const Δλ = (to.lng - from.lng) * Math.PI / 180

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return R * c // в метрах
}

// Функция для получения оценки стоимости топлива
export const calculateFuelCost = (
  distanceInMeters: number,
  fuelConsumption: number,
  fuelPrice: number = 55
): number => {
  const distanceInKm = distanceInMeters / 1000
  const fuelConsumed = (distanceInKm / 100) * fuelConsumption
  return fuelConsumed * fuelPrice
}

// Функция для форматирования расстояния
export const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)} м`
  }
  return `${(meters / 1000).toFixed(1)} км`
}

// Функция для форматирования длительности
export const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  
  if (hours > 0) {
    return `${hours} ч ${minutes} мин`
  }
  return `${minutes} мин`
}
