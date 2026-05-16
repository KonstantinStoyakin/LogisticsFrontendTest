// src/pages/admin/Monitoring.tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Map, Truck, Package, Navigation, Clock, Plus, MapPin, TrendingUp, Users } from 'lucide-react'
import Card from '@/components/common/Card'
import StatusBadge from '@/components/common/StatusBadge'
import RouteMap from '@/components/common/RouteMap'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useActiveTrips, useMonitoringStats } from '@/hooks/api/useMonitoring'
import { Trip } from '@/types'

const AdminMonitoring = () => {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null)
  
  const { data: activeTrips = [], isLoading: tripsLoading, error: tripsError } = useActiveTrips()
  const { data: stats, isLoading: statsLoading } = useMonitoringStats()

  const filteredTrips = activeTrips.filter(trip =>
    trip.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    trip.driverId.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getMapPoints = (trip: Trip) => {
    if (!trip.stops || trip.stops.length === 0) return []
    
    const loadingStop = {
      city: trip.route.loadingLocationId,
      status: trip.currentStopIndex > 0 ? 'completed' as const : 'arrived' as const
    }
    
    const destinationStops = trip.stops.map((stop, idx) => ({
      city: stop.locationId,
      status: idx < trip.currentStopIndex - 1 ? 'completed' as const :
              idx === trip.currentStopIndex - 1 ? 'arrived' as const :
              'pending' as const
    }))
    
    return [loadingStop, ...destinationStops]
  }

  const getStatusText = (status: string) => {
    switch(status) {
      case 'loading': return 'Погрузка'
      case 'in_transit': return 'В пути'
      case 'unloading': return 'Разгрузка'
      case 'completed': return 'Завершен'
      default: return status
    }
  }

  const getStatusType = (status: string): 'success' | 'warning' | 'error' | 'info' => {
    switch(status) {
      case 'loading': return 'info'
      case 'in_transit': return 'warning'
      case 'unloading': return 'warning'
      case 'completed': return 'success'
      default: return 'info'
    }
  }

  if (tripsLoading || statsLoading) return <LoadingSpinner />

  if (tripsError) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Ошибка загрузки данных мониторинга</p>
        <button onClick={() => window.location.reload()} className="mt-4 text-primary">
          Попробовать снова
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Мониторинг рейсов</h1>
          <p className="text-gray-600">Управление и отслеживание всех активных рейсов</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 flex items-center text-sm"
          >
            <Clock className="h-4 w-4 mr-2" />
            Обновить
          </button>
          <button
            onClick={() => navigate('/admin/trips/new')}
            className="bg-primary text-white px-5 py-2 rounded-xl hover:bg-primary-dark flex items-center text-sm"
          >
            <Plus className="h-4 w-4 mr-2" />
            Новый рейс
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600 font-medium">Активные рейсы</p>
              <p className="text-3xl font-bold text-blue-900">{stats?.activeTrips || activeTrips.length}</p>
            </div>
            <div className="bg-blue-500 p-3 rounded-xl">
              <Truck className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 font-medium">В пути</p>
              <p className="text-3xl font-bold text-green-900">
                {activeTrips.filter(t => t.status === 'in_transit').length}
              </p>
            </div>
            <div className="bg-green-500 p-3 rounded-xl">
              <Navigation className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-600 font-medium">Разгрузка</p>
              <p className="text-3xl font-bold text-yellow-900">
                {activeTrips.filter(t => t.status === 'unloading').length}
              </p>
            </div>
            <div className="bg-yellow-500 p-3 rounded-xl">
              <Package className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-600 font-medium">Загрузка ТС</p>
              <p className="text-3xl font-bold text-purple-900">{stats?.utilizationRate || 78}%</p>
            </div>
            <div className="bg-purple-500 p-3 rounded-xl">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <input
          type="text"
          placeholder="Поиск по номеру рейса или водителю..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-white"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content - Map and Trips */}
        <div className="lg:col-span-2 space-y-6">
          {/* Route Map */}
          {selectedTrip ? (
            <RouteMap
              points={getMapPoints(selectedTrip)}
              currentPointIndex={selectedTrip.currentStopIndex}
              loadingCity={selectedTrip.route.loadingLocationId}
            />
          ) : activeTrips.length > 0 ? (
            <RouteMap
              points={getMapPoints(activeTrips[0])}
              currentPointIndex={activeTrips[0].currentStopIndex}
              loadingCity={activeTrips[0].route.loadingLocationId}
            />
          ) : (
            <Card title="🗺️ Карта маршрутов">
              <div className="h-80 flex items-center justify-center">
                <div className="text-center">
                  <Map className="h-16 w-16 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">Нет активных рейсов</p>
                  <button
                    onClick={() => navigate('/admin/trips/new')}
                    className="mt-3 text-primary hover:text-primary-dark text-sm"
                  >
                    Создать новый рейс
                  </button>
                </div>
              </div>
            </Card>
          )}

          {/* Active Trips List */}
          <Card title="🚚 Активные рейсы">
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredTrips.map((trip) => (
                <div
                  key={trip.id}
                  className={`p-4 border rounded-xl cursor-pointer transition-all ${
                    selectedTrip?.id === trip.id
                      ? 'border-primary bg-primary/5 shadow-md'
                      : 'border-gray-200 hover:border-primary/50 hover:shadow-sm'
                  }`}
                  onClick={() => setSelectedTrip(trip)}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className="font-bold text-gray-800 text-lg">Рейс {trip.id}</span>
                      <p className="text-sm text-gray-500 mt-1">
                        {trip.vehicle.brand} {trip.vehicle.model} · {trip.vehicle.licensePlate}
                      </p>
                    </div>
                    <StatusBadge
                      status={getStatusText(trip.status)}
                      type={getStatusType(trip.status)}
                    />
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-2">
                    <p className="line-clamp-1">
                      📍 {trip.stops && trip.stops.length > 0 
                        ? `${trip.route.loadingLocationId} → ${trip.stops[trip.stops.length - 1].locationId}`
                        : trip.route.loadingLocationId}
                    </p>
                    {trip.stops && (
                      <p className="text-xs text-gray-400 mt-1">
                        Остановка: {trip.currentStopIndex} из {trip.stops.length}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                    <span className="flex items-center">
                      <Users className="h-3 w-3 mr-1" />
                      {trip.driverId}
                    </span>
                    <span className="flex items-center">
                      <Package className="h-3 w-3 mr-1" />
                      {trip.pallets.filter(p => p.isDelivered).length}/{trip.pallets.length}
                    </span>
                  </div>
                  
                  <div className="mt-2">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Прогресс</span>
                      <span>
                        {trip.pallets.length > 0 
                          ? Math.round((trip.pallets.filter(p => p.isDelivered).length / trip.pallets.length) * 100)
                          : 0}%
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-bar-fill bg-gradient-to-r from-blue-500 to-green-500"
                        style={{ 
                          width: `${trip.pallets.length > 0 
                            ? Math.round((trip.pallets.filter(p => p.isDelivered).length / trip.pallets.length) * 100)
                            : 0}%` 
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
              
              {filteredTrips.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Truck className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>Нет активных рейсов</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Selected Trip Details */}
          {selectedTrip && (
            <Card title={`📍 Детали рейса ${selectedTrip.id}`}>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-500">Водитель</div>
                  <div className="font-medium flex items-center mt-1">
                    <Users className="h-4 w-4 mr-2 text-gray-400" />
                    {selectedTrip.driverId}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Транспорт</div>
                  <div className="font-medium flex items-center mt-1">
                    <Truck className="h-4 w-4 mr-2 text-gray-400" />
                    {selectedTrip.vehicle.brand} {selectedTrip.vehicle.model}
                  </div>
                </div>
                {selectedTrip.stops && selectedTrip.stops.length > 0 && (
                  <div>
                    <div className="text-sm text-gray-500">Текущая остановка</div>
                    <div className="font-medium flex items-center mt-1">
                      <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                      {selectedTrip.stops[Math.min(selectedTrip.currentStopIndex, selectedTrip.stops.length - 1)]?.locationId || 'Н/Д'}
                    </div>
                  </div>
                )}
                <div>
                  <div className="text-sm text-gray-500">Прогресс доставки</div>
                  <div className="font-medium mt-1">
                    {selectedTrip.pallets.filter(p => p.isDelivered).length} из {selectedTrip.pallets.length} грузов
                  </div>
                </div>
                {selectedTrip.costEstimate && (
                  <div>
                    <div className="text-sm text-gray-500">Стоимость рейса</div>
                    <div className="font-medium mt-1">
                      {Math.round(selectedTrip.costEstimate.totalCost).toLocaleString()} ₽
                    </div>
                  </div>
                )}
                
                <button
                  onClick={() => navigate(`/admin/trip/${selectedTrip.id}`)}
                  className="w-full bg-primary text-white py-2.5 rounded-xl hover:bg-primary-dark transition-colors"
                >
                  Открыть рейс
                </button>
              </div>
            </Card>
          )}

          {/* Recent Activity */}
          <Card title="📋 Последние события">
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {activeTrips.slice(0, 5).map((trip) => (
                <div key={trip.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-xl">
                  <div className={`p-2 rounded-lg ${
                    trip.status === 'in_transit' ? 'bg-green-100' : 
                    trip.status === 'loading' ? 'bg-yellow-100' : 'bg-blue-100'
                  }`}>
                    <Truck className={`h-4 w-4 ${
                      trip.status === 'in_transit' ? 'text-green-600' : 
                      trip.status === 'loading' ? 'text-yellow-600' : 'text-blue-600'
                    }`} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-800">
                      Рейс {trip.id}: {getStatusText(trip.status)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(trip.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
              {activeTrips.length === 0 && (
                <p className="text-center text-gray-500 py-4">Нет активных событий</p>
              )}
            </div>
          </Card>

          {/* Quick Actions */}
          <Card title="⚡ Быстрые действия">
            <div className="space-y-2">
              <button
                onClick={() => navigate('/admin/trips/new')}
                className="w-full flex items-center justify-between p-3 bg-primary/5 hover:bg-primary/10 rounded-xl transition-colors"
              >
                <span className="flex items-center">
                  <Plus className="h-5 w-5 mr-3 text-primary" />
                  <span className="font-medium">Создать новый рейс</span>
                </span>
                <span>→</span>
              </button>
              <button
                onClick={() => navigate('/admin/vehicles')}
                className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <span className="flex items-center">
                  <Truck className="h-5 w-5 mr-3 text-gray-600" />
                  <span className="font-medium">Управление транспортом</span>
                </span>
                <span>→</span>
              </button>
              <button
                onClick={() => navigate('/admin/locations')}
                className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <span className="flex items-center">
                  <MapPin className="h-5 w-5 mr-3 text-gray-600" />
                  <span className="font-medium">Пункты погрузки/выгрузки</span>
                </span>
                <span>→</span>
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default AdminMonitoring
