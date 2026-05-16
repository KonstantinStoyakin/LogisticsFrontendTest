// src/components/common/RouteMap.tsx
import { useEffect, useState } from 'react'
import { MapPin, Navigation, CheckCircle, Circle } from 'lucide-react'
import { cityPositions } from '@/types'

interface RoutePoint {
  city: string
  address?: string
  status: 'loading' | 'arrived' | 'completed' | 'pending'
}

interface RouteMapProps {
  points: RoutePoint[]
  currentPointIndex: number
  loadingCity: string
  className?: string
}

const RouteMap = ({ points, currentPointIndex, className = '' }: RouteMapProps) => {
  const [displayIndex, setDisplayIndex] = useState(currentPointIndex)

  useEffect(() => {
    if (currentPointIndex !== displayIndex) {
      const timer = setTimeout(() => {
        setDisplayIndex(currentPointIndex)
      }, 800)
      return () => clearTimeout(timer)
    }
  }, [currentPointIndex])

  useEffect(() => {
    setDisplayIndex(currentPointIndex)
  }, [])

  const getCityPosition = (city: string) => {
    const cityName = city.split(',')[0].trim()
    const pos = cityPositions[cityName]
    if (pos) return pos
    const hash = cityName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    return { x: 100 + (hash % 500), y: 100 + ((hash * 7) % 400) }
  }

  const allPositions = points.map(p => getCityPosition(p.city))
  const minX = Math.min(...allPositions.map(p => p.x)) - 40
  const maxX = Math.max(...allPositions.map(p => p.x)) + 40
  const minY = Math.min(...allPositions.map(p => p.y)) - 40
  const maxY = Math.max(...allPositions.map(p => p.y)) + 40
  const rangeX = maxX - minX || 1
  const rangeY = maxY - minY || 1

  const normalizedPositions = allPositions.map(p => ({
    x: ((p.x - minX) / rangeX) * 100,
    y: ((p.y - minY) / rangeY) * 100
  }))

  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
      {/* Заголовок */}
      <div className="px-5 py-3 border-b border-gray-100 flex justify-between items-center">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <Navigation className="h-4 w-4 text-green-600" />
          </div>
          Маршрут
        </h3>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500" /> Пройдено
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-500" /> Текущий
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-gray-300" /> Ожидает
          </span>
        </div>
      </div>

      {/* Карта */}
      <div className="relative h-64 bg-gradient-to-br from-slate-50 to-blue-50 px-4 py-4">
        {/* SVG линии маршрута */}
        <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }}>
          {normalizedPositions.map((pos, idx) => {
            if (idx === 0) return null
            const prev = normalizedPositions[idx - 1]
            const isCompleted = idx <= displayIndex
            
            return (
              <line
                key={idx}
                x1={`${prev.x}%`}
                y1={`${prev.y}%`}
                x2={`${pos.x}%`}
                y2={`${pos.y}%`}
                stroke={isCompleted ? '#10b981' : '#e2e8f0'}
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={isCompleted ? 'none' : '6,4'}
              />
            )
          })}
        </svg>

        {/* Точки городов */}
        {normalizedPositions.map((pos, idx) => {
          const isCompleted = idx < displayIndex
          const isCurrent = idx === displayIndex
          const isPending = idx > displayIndex

          return (
            <div
              key={idx}
              className="absolute transition-all duration-700"
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                transform: 'translate(-50%, -50%)',
                zIndex: isCurrent ? 10 : 1
              }}
            >
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center
                transition-all duration-300
                ${isCompleted ? 'bg-green-100' : ''}
                ${isCurrent ? 'bg-blue-100 ring-4 ring-blue-200 animate-pulse' : ''}
                ${isPending ? 'bg-gray-100' : ''}
              `}>
                {isCompleted ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : isCurrent ? (
                  <MapPin className="h-5 w-5 text-blue-600" />
                ) : (
                  <Circle className="h-5 w-5 text-gray-400" />
                )}
              </div>

              <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <div className={`
                  text-xs font-medium px-2 py-1 rounded-full
                  ${isCompleted ? 'text-green-700 bg-green-50' : ''}
                  ${isCurrent ? 'text-blue-700 bg-blue-50 font-bold' : ''}
                  ${isPending ? 'text-gray-500 bg-gray-50' : ''}
                `}>
                  {points[idx].city.split(',')[0]}
                </div>
              </div>

              {isCurrent && (
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 animate-bounce">
                  <span className="text-2xl">🚚</span>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Список точек */}
      <div className="px-4 py-3 border-t border-gray-100">
        <div className="flex items-center gap-1 overflow-x-auto">
          {points.map((point, idx) => (
            <div key={idx} className="flex items-center">
              <div className={`
                flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs whitespace-nowrap
                ${idx < displayIndex ? 'bg-green-50 text-green-700' : ''}
                ${idx === displayIndex ? 'bg-blue-50 text-blue-700 font-medium' : ''}
                ${idx > displayIndex ? 'bg-gray-50 text-gray-500' : ''}
              `}>
                <span className={`
                  w-1.5 h-1.5 rounded-full
                  ${idx < displayIndex ? 'bg-green-500' : ''}
                  ${idx === displayIndex ? 'bg-blue-500' : ''}
                  ${idx > displayIndex ? 'bg-gray-400' : ''}
                `} />
                {point.city.split(',')[0]}
              </div>
              {idx < points.length - 1 && (
                <span className="text-gray-300 mx-0.5 text-xs">→</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default RouteMap
