// src/pages/admin/TripDetail.tsx
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Truck, MapPin, Package, Calendar, Fuel, User } from 'lucide-react'
import Card from '@/components/common/Card'
import StatusBadge from '@/components/common/StatusBadge'
import CapacityGauge from '@/components/common/CapacityGauge'
import RouteMap from '@/components/common/RouteMap'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useTrip } from '@/hooks/api/useTrips'
import { useLocations } from '@/hooks/api/useLocations'

const AdminTripDetail = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const { data: trip, isLoading, error } = useTrip(id!)
  const { data: locations = [] } = useLocations()

  if (isLoading) return <LoadingSpinner />

  if (error || !trip) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Ошибка загрузки рейса</p>
        <button onClick={() => navigate('/admin/trips')} className="mt-4 text-primary">
          Вернуться к списку рейсов
        </button>
      </div>
    )
  }

  // Получаем названия локаций по ID
  const getLocationName = (locationId: string) => {
    const location = locations.find(l => l.id === locationId)
    return location ? `${location.city}, ${location.address}` : locationId
  }

  // Точки для карты
  const mapPoints = trip.stops && trip.stops.length > 0
    ? [
        { city: getLocationName(trip.route.loadingLocationId), status: trip.currentStopIndex > 0 ? 'completed' as const : 'arrived' as const },
        ...trip.stops.map((stop, idx) => ({
          city: getLocationName(stop.locationId),
          status: idx < trip.currentStopIndex - 1 ? 'completed' as const :
                  idx === trip.currentStopIndex - 1 ? 'arrived' as const :
                  'pending' as const
        }))
      ]
    : []

  const totalWeight = trip.pallets.reduce((sum, p) => sum + p.weight, 0)
  const totalVolume = trip.pallets.reduce((sum, p) => sum + p.volume, 0)
  const loadedCount = trip.pallets.filter(p => p.isLoaded).length
  const deliveredCount = trip.pallets.filter(p => p.isDelivered).length

  const getStatusText = (status: string) => {
    switch(status) {
      case 'loading': return 'Погрузка'
      case 'in_transit': return 'В пути'
      case 'unloading': return 'Разгрузка'
      case 'completed': return 'Завершен'
      default: return status
    }
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate('/admin/trips')}
        className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="h-5 w-5 mr-2" />
        Назад к рейсам
      </button>

      {/* Header */}
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Рейс {trip.id}</h1>
          <p className="text-gray-600 mt-1">
            {getLocationName(trip.route.loadingLocationId)} 
            {trip.stops && trip.stops.length > 0 && 
              ` → ${getLocationName(trip.stops[trip.stops.length - 1].locationId)}`}
          </p>
        </div>
        <StatusBadge
          status={getStatusText(trip.status)}
          type={trip.status === 'loading' ? 'info' : 
                trip.status === 'in_transit' ? 'warning' : 
                trip.status === 'completed' ? 'success' : 'warning'}
        />
      </div>

      {/* Route Map */}
      {mapPoints.length > 0 && (
        <RouteMap
          points={mapPoints}
          currentPointIndex={trip.currentStopIndex}
          loadingCity={getLocationName(trip.route.loadingLocationId)}
        />
      )}

      {/* Main information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Vehicle and Driver */}
        <Card title="🚚 Транспорт и водитель">
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <Truck className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="font-medium text-gray-800">
                  {trip.vehicle.brand} {trip.vehicle.model}
                </div>
                <div className="text-sm text-gray-500">{trip.vehicle.licensePlate}</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <User className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="font-medium text-gray-800">{trip.driverId}</div>
                <div className="text-sm text-gray-500">Водитель</div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="text-sm font-medium text-gray-500 mb-3">Загрузка транспорта</h4>
              <CapacityGauge
                usedWeight={totalWeight}
                maxWeight={trip.vehicle.maxWeight}
                usedVolume={totalVolume}
                maxVolume={trip.vehicle.maxVolume}
              />
            </div>
          </div>
        </Card>

        {/* Cost Estimate */}
        {trip.costEstimate && (
          <Card title="💰 Смета поездки">
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-500 flex items-center">
                  <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                  Расстояние
                </span>
                <span className="font-medium">{trip.costEstimate.distance} км</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-500 flex items-center">
                  <Fuel className="h-4 w-4 mr-2 text-gray-400" />
                  Расход топлива
                </span>
                <span className="font-medium">{trip.vehicle.fuelConsumption} л/100км</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-500">Потребуется топлива</span>
                <span className="font-medium">{trip.costEstimate.fuelConsumed.toFixed(1)} л</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-500">Цена топлива</span>
                <span className="font-medium">{trip.costEstimate.fuelPrice} ₽/л</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-500">Затраты на топливо</span>
                <span className="font-medium">{Math.round(trip.costEstimate.fuelCost)} ₽</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-500">Платные дороги</span>
                <span className="font-medium">{Math.round(trip.costEstimate.tollCost)} ₽</span>
              </div>
              <div className="border-t pt-3 flex justify-between items-center">
                <span className="font-bold text-gray-800">Итого</span>
                <span className="font-bold text-lg text-primary">
                  {Math.round(trip.costEstimate.totalCost)} ₽
                </span>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Pallets List */}
      <Card title={`📦 Грузы (${trip.pallets.length})`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">№</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Название</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Пункт</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Вес</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Объем</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Статус</th>
              </tr>
            </thead>
            <tbody>
              {trip.pallets.map((pallet, idx) => (
                <tr key={pallet.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-sm text-gray-600">{idx + 1}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-gray-400" />
                      <span className="font-medium text-gray-800">{pallet.name || `Паллет ${idx + 1}`}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {getLocationName(pallet.destinationLocationId)}
                  </td>
                  <td className="py-3 px-4 text-sm">{pallet.weight} кг</td>
                  <td className="py-3 px-4 text-sm">{pallet.volume.toFixed(2)} м³</td>
                  <td className="py-3 px-4">
                    <StatusBadge
                      status={pallet.isDelivered ? 'Доставлен' : pallet.isLoaded ? 'В пути' : 'Ожидает'}
                      type={pallet.isDelivered ? 'success' : pallet.isLoaded ? 'warning' : 'info'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-800">{trip.pallets.length}</div>
            <div className="text-xs text-gray-500">Всего</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{loadedCount}</div>
            <div className="text-xs text-gray-500">В пути</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{deliveredCount}</div>
            <div className="text-xs text-gray-500">Доставлено</div>
          </div>
        </div>
      </Card>

      {/* Timeline */}
      <Card title="📅 Хронология">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <Calendar className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <div className="font-medium text-gray-800">Рейс создан</div>
              <div className="text-sm text-gray-500">
                {new Date(trip.createdAt).toLocaleString()}
              </div>
            </div>
          </div>
          {trip.startedAt && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Truck className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="font-medium text-gray-800">Отправление</div>
                <div className="text-sm text-gray-500">
                  {new Date(trip.startedAt).toLocaleString()}
                </div>
              </div>
            </div>
          )}
          {trip.completedAt && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <MapPin className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="font-medium text-gray-800">Завершен</div>
                <div className="text-sm text-gray-500">
                  {new Date(trip.completedAt).toLocaleString()}
                </div>
              </div>
            </div>
          )}
          {!trip.completedAt && trip.status === 'in_transit' && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center animate-pulse">
                <MapPin className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <div className="font-medium text-gray-800">Текущая позиция</div>
                <div className="text-sm text-gray-500">
                  {trip.stops && trip.stops.length > 0
                    ? getLocationName(trip.stops[Math.min(trip.currentStopIndex, trip.stops.length - 1)]?.locationId)
                    : 'В пути'}
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

export default AdminTripDetail
