// src/pages/driver/Dashboard.tsx
import { useNavigate } from 'react-router-dom'
import { Truck, Package, Clock, ArrowRight } from 'lucide-react'
import Card from '@/components/common/Card'
import StatusBadge from '@/components/common/StatusBadge'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useTrips } from '@/hooks/api/useTrips'
import { useAuthStore } from '@/store/authStore'

const DriverDashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { data: trips = [], isLoading, error } = useTrips({ driverId: user?.id })

  const activeTrip = trips.find(t => t.status !== 'completed')
  const completedTrips = trips.filter(t => t.status === 'completed')

  const handleContinueTrip = () => {
    if (!activeTrip) return
    
    if (activeTrip.status === 'loading') {
      navigate(`/driver/trip/${activeTrip.id}/loading`)
    } else if (activeTrip.status === 'in_transit') {
      navigate(`/driver/trip/${activeTrip.id}/unloading`)
    }
  }

  const getStatusAction = () => {
    switch(activeTrip?.status) {
      case 'loading': return 'Начать погрузку'
      case 'in_transit': return 'Продолжить разгрузку'
      case 'unloading': return 'Завершить разгрузку'
      default: return 'Просмотреть'
    }
  }

  if (isLoading) return <LoadingSpinner />

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Ошибка загрузки рейсов</p>
        <button onClick={() => window.location.reload()} className="mt-4 text-primary">
          Попробовать снова
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Мои рейсы</h1>

      {/* Active Trip */}
      {activeTrip ? (
        <div className="bg-gradient-to-r from-primary/5 to-primary/10 rounded-2xl border border-primary/20 overflow-hidden">
          <div className="p-5">
            <div className="flex justify-between items-start mb-4 flex-wrap gap-2">
              <div>
                <div className="flex items-center space-x-2">
                  <Truck className="h-5 w-5 text-primary" />
                  <span className="font-bold text-lg text-gray-800">Активный рейс #{activeTrip.id}</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {activeTrip.vehicle.model} · {activeTrip.vehicle.licensePlate}
                </p>
              </div>
              <StatusBadge 
                status={activeTrip.status === 'loading' ? 'Погрузка' : activeTrip.status === 'in_transit' ? 'В пути' : 'Разгрузка'} 
                type={activeTrip.status === 'loading' ? 'info' : 'warning'} 
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-4">
              {activeTrip.stops?.map((stop, idx) => (
                <div key={idx} className="flex items-center">
                  {idx > 0 && <ArrowRight className="h-3 w-3 text-gray-400" />}
                  <span className={`text-sm ${idx === activeTrip.currentStopIndex ? 'font-bold text-primary' : 'text-gray-600'}`}>
                    {stop.locationId}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <Package className="h-4 w-4 mr-2" />
                <span>Загружено: {activeTrip.pallets.filter(p => p.isLoaded).length}/{activeTrip.pallets.length}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Clock className="h-4 w-4 mr-2" />
                <span>Создан: {new Date(activeTrip.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            <button
              onClick={handleContinueTrip}
              className="w-full bg-primary text-white py-3 rounded-xl font-medium hover:bg-primary-dark transition-colors"
            >
              {getStatusAction()} →
            </button>
          </div>
        </div>
      ) : (
        <Card>
          <div className="text-center py-8">
            <Truck className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">Нет активных рейсов</p>
            <p className="text-sm text-gray-500">Ожидайте назначения нового рейса</p>
          </div>
        </Card>
      )}

      {/* Completed Trips */}
      {completedTrips.length > 0 && (
        <Card title="📋 История рейсов">
          <div className="space-y-3">
            {completedTrips.map((trip) => (
              <div key={trip.id} className="p-4 bg-gray-50 rounded-xl">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="font-medium text-gray-800">Рейс {trip.id}</span>
                    <p className="text-sm text-gray-500 mt-1">
                      {trip.stops?.length || 0} остановок
                    </p>
                  </div>
                  <StatusBadge status="Завершен" type="success" />
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  {trip.completedAt && new Date(trip.completedAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}

export default DriverDashboard
