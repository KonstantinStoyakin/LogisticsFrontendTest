// src/pages/driver/Unloading.tsx
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Package, CheckCircle, Navigation, Building } from 'lucide-react'
import Card from '@/components/common/Card'
import RouteMap from '@/components/common/RouteMap'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useTrip, useTripActions } from '@/hooks/api/useTrips'
import { useOfflineStore } from '@/store/offlineStore'
import { offlineService } from '@/services/offline.service'
import { PalletPlace } from '@/types'
import toast from 'react-hot-toast'

const DriverUnloading = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const { data: trip, isLoading, error } = useTrip(id!)
  const { unloadPallet } = useTripActions()
  const { isOnline } = useOfflineStore()

  const [pallets, setPallets] = useState<PalletPlace[]>([])
  const [currentStopIndex, setCurrentStopIndex] = useState(0)
  const [arrivedAtCurrentStop, setArrivedAtCurrentStop] = useState(false)
  const [tripCompleted, setTripCompleted] = useState(false)

  useEffect(() => {
    if (trip) {
      setPallets(trip.pallets)
      setCurrentStopIndex(trip.currentStopIndex)
    }
  }, [trip])

  if (isLoading) return <LoadingSpinner />

  if (error || !trip) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Ошибка загрузки рейса</p>
        <button onClick={() => navigate('/driver/dashboard')} className="mt-4 text-primary">
          Вернуться к рейсам
        </button>
      </div>
    )
  }

  const stops = trip.stops || []
  const currentStop = stops[currentStopIndex]
  const palletsForCurrentStop = pallets.filter(
    p => p.destinationLocationId === currentStop?.locationId && !p.isDelivered
  )
  const allDeliveredAtCurrentStop = palletsForCurrentStop.length === 0

  const mapPoints = [
    { city: trip.route.loadingLocationId, status: 'completed' as const },
    ...stops.map((stop, idx) => ({
      city: stop.locationId,
      status: idx < currentStopIndex ? 'completed' as const :
              idx === currentStopIndex ? (arrivedAtCurrentStop ? 'arrived' as const : 'pending' as const) :
              'pending' as const
    }))
  ]

  const handleArriveAtStop = () => {
    setArrivedAtCurrentStop(true)

    if (!isOnline) {
      offlineService.addOfflineMutation({
        type: 'ARRIVE_AT_STOP',
        payload: { stopIndex: currentStopIndex, tripId: trip.id },
        tripId: trip.id
      })
    }

    toast.success(`📍 Прибыли в ${currentStop?.locationId}`)
  }

  const handleDeliverPallet = async (palletId: string) => {
    try {
      if (isOnline) {
        await unloadPallet.mutateAsync({ tripId: trip.id, palletId })
      } else {
        offlineService.addOfflineMutation({
          type: 'UNLOAD_PALLET',
          payload: { palletId, tripId: trip.id, locationId: currentStop?.locationId },
          tripId: trip.id
        })
      }

      setPallets(prev => prev.map(p =>
        p.id === palletId ? { ...p, isDelivered: true } : p
      ))

      toast.success('📦 Груз доставлен')
    } catch (error) {
      toast.error('Ошибка при доставке груза')
    }
  }

  const handleCompleteStop = () => {
    if (currentStopIndex >= stops.length - 1) {
      setTripCompleted(true)
      toast.success('🏁 Рейс завершен! Спасибо за работу!')
      setTimeout(() => {
        navigate('/driver/dashboard')
      }, 2000)
    } else {
      setCurrentStopIndex(currentStopIndex + 1)
      setArrivedAtCurrentStop(false)
      toast.success(`🚚 Следуйте в ${stops[currentStopIndex + 1]?.locationId}`)
    }
  }

  const remainingStops = stops.slice(currentStopIndex + 1)
  const totalPalletsForTrip = pallets.filter(p => p.isLoaded).length
  const deliveredPallets = pallets.filter(p => p.isDelivered).length

  if (tripCompleted) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Рейс завершен!</h2>
          <p className="text-gray-600 mb-4">Все грузы доставлены</p>
          <p className="text-sm text-gray-500">
            Доставлено: {deliveredPallets} из {totalPalletsForTrip}
          </p>
          <button
            onClick={() => navigate('/driver/dashboard')}
            className="mt-6 bg-primary text-white px-6 py-2.5 rounded-xl hover:bg-primary-dark"
          >
            Вернуться к рейсам
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-10">
      <button
        onClick={() => navigate('/driver/dashboard')}
        className="flex items-center text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-5 w-5 mr-2" />
        Назад к рейсам
      </button>

      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Рейс #{trip.id}</h1>
          <p className="text-gray-600">
            Прогресс доставки: {deliveredPallets} из {totalPalletsForTrip} грузов
          </p>
        </div>
        <div className="bg-primary/10 px-4 py-2 rounded-xl">
          <span className="text-primary font-bold">
            Остановка {currentStopIndex + 1} из {stops.length}
          </span>
        </div>
      </div>

      {/* Route Map */}
      <RouteMap
        points={mapPoints}
        currentPointIndex={currentStopIndex + 1}
        loadingCity={trip.route.loadingLocationId}
      />

      {/* Current Stop */}
      <Card title={`📍 Текущая остановка: ${currentStop?.locationId || '—'}`}>
        <div className="space-y-4">
          <div className="bg-blue-50 rounded-xl p-4">
            <div className="flex items-start space-x-3">
              <Building className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <p className="font-medium text-gray-800">{currentStop?.locationId}</p>
                <p className="text-sm text-gray-600 mt-1">
                  Паллет к доставке: {palletsForCurrentStop.length}
                </p>
              </div>
            </div>
          </div>

          {!arrivedAtCurrentStop ? (
            <button
              onClick={handleArriveAtStop}
              className="w-full bg-blue-600 text-white py-4 rounded-xl font-medium hover:bg-blue-700 transition-colors text-lg"
            >
              <Navigation className="h-5 w-5 inline mr-2" />
              Отметить прибытие
            </button>
          ) : (
            <>
              <div className="bg-yellow-50 rounded-xl p-4">
                <h3 className="font-medium mb-3 text-yellow-800">
                  📦 Грузы к доставке ({palletsForCurrentStop.length}):
                </h3>
                {palletsForCurrentStop.length > 0 ? (
                  <div className="space-y-3">
                    {palletsForCurrentStop.map(pallet => (
                      <div key={pallet.id} className="flex items-center justify-between p-4 bg-white rounded-lg border border-yellow-200">
                        <div className="flex items-center space-x-3">
                          <Package className="h-5 w-5 text-gray-500" />
                          <div>
                            <span className="font-medium">{pallet.name || `Паллет ${pallet.baleNumber}`}</span>
                            <p className="text-sm text-gray-500">
                              {pallet.weight} кг · {pallet.volume.toFixed(2)} м³
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeliverPallet(pallet.id)}
                          disabled={unloadPallet.isPending}
                          className="bg-primary text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors disabled:opacity-50"
                        >
                          Доставлено ✓
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-green-600 flex items-center">
                    <CheckCircle className="h-5 w-5 mr-2" />
                    Все грузы доставлены на этой остановке
                  </p>
                )}
              </div>

              {allDeliveredAtCurrentStop && (
                <button
                  onClick={handleCompleteStop}
                  className="w-full bg-green-600 text-white py-4 rounded-xl font-medium hover:bg-green-700 transition-colors text-lg"
                >
                  {currentStopIndex >= stops.length - 1 ? (
                    <>
                      <CheckCircle className="h-5 w-5 inline mr-2" />
                      Завершить рейс
                    </>
                  ) : (
                    <>
                      <Navigation className="h-5 w-5 inline mr-2" />
                      Едем в {stops[currentStopIndex + 1]?.locationId}
                    </>
                  )}
                </button>
              )}
            </>
          )}
        </div>
      </Card>

      {/* Remaining Stops */}
      {remainingStops.length > 0 && (
        <Card title="🗺️ Оставшиеся остановки">
          <div className="space-y-3">
            {remainingStops.map((stop, idx) => {
              const stopPallets = pallets.filter(
                p => p.destinationLocationId === stop.locationId && !p.isDelivered
              )

              return (
                <div key={stop.locationId} className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-bold mr-3">
                      {currentStopIndex + idx + 2}
                    </div>
                    <div>
                      <span className="font-medium">{stop.locationId}</span>
                      {stopPallets.length > 0 && (
                        <span className="text-sm text-gray-500 ml-2">
                          📦 {stopPallets.length} к доставке
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}
    </div>
  )
}

export default DriverUnloading
