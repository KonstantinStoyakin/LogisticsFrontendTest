// src/pages/driver/Loading.tsx
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Package, Truck } from 'lucide-react'
import Card from '@/components/common/Card'
import PalletCard from '@/components/common/PalletCard'
import CapacityGauge from '@/components/common/CapacityGauge'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useTrip, useTripActions } from '@/hooks/api/useTrips'
import { useOfflineStore } from '@/store/offlineStore'
import { offlineService } from '@/services/offline.service'
import toast from 'react-hot-toast'

const DriverLoading = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const { data: trip, isLoading, error } = useTrip(id!)
  const { loadPallet, completeLoading } = useTripActions()
  const { isOnline } = useOfflineStore()

  const [localPallets, setLocalPallets] = useState(trip?.pallets || [])

  useEffect(() => {
    if (trip?.pallets) {
      setLocalPallets(trip.pallets)
    }
  }, [trip?.pallets])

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

  const loadedPallets = localPallets.filter(p => p.isLoaded)
  const totalWeight = loadedPallets.reduce((sum, p) => sum + p.weight, 0)
  const totalVolume = loadedPallets.reduce((sum, p) => sum + p.volume, 0)

  // Group pallets by destination (LIFO order)
  const stops = trip.stops || []
  const farZonePallets = stops.length > 0 
    ? localPallets.filter(p => p.destinationLocationId === stops[stops.length - 1].locationId)
    : []
  const nearZonePallets = stops.length > 0
    ? localPallets.filter(p => p.destinationLocationId === stops[0]?.locationId)
    : []
  const midZonePallets = localPallets.filter(
    p => !farZonePallets.includes(p) && !nearZonePallets.includes(p)
  )

  const allLoaded = localPallets.every(p => p.isLoaded)

  const handleLoadPallet = async (palletId: string) => {
    const pallet = localPallets.find(p => p.id === palletId)
    if (!pallet) return

    const newWeight = totalWeight + pallet.weight
    const newVolume = totalVolume + pallet.volume

    if (newWeight > trip.vehicle.maxWeight) {
      toast.error(`Превышение грузоподъемности! Максимум ${trip.vehicle.maxWeight} кг`)
      return
    }

    if (newVolume > trip.vehicle.maxVolume) {
      toast.error(`Превышение объема! Максимум ${trip.vehicle.maxVolume} м³`)
      return
    }

    try {
      if (isOnline) {
        await loadPallet.mutateAsync({ tripId: trip.id, palletId })
      } else {
        offlineService.addOfflineMutation({
          type: 'LOAD_PALLET',
          payload: { palletId, tripId: trip.id },
          tripId: trip.id
        })
      }

      setLocalPallets(prev => prev.map(p => 
        p.id === palletId ? { ...p, isLoaded: true } : p
      ))
      
      toast.success('Паллет загружен')
      
      if (window.navigator.vibrate) {
        window.navigator.vibrate(50)
      }
    } catch (error) {
      toast.error('Ошибка при загрузке паллета')
    }
  }

  const handleCompleteLoading = async () => {
    try {
      await completeLoading.mutateAsync(trip.id)
      toast.success('Погрузка завершена! Рейс отправлен в путь')
      navigate('/driver/dashboard')
    } catch (error) {
      toast.error('Ошибка при завершении погрузки')
    }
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
          <h1 className="text-2xl font-bold text-gray-800">Погрузка рейса #{trip.id}</h1>
          <p className="text-gray-600">
            {stops.length > 0 
              ? `${trip.route.loadingLocationId} → ${stops[stops.length - 1].locationId}`
              : trip.route.loadingLocationId}
          </p>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-500">Прогресс</div>
          <div className="text-2xl font-bold text-primary">
            {loadedPallets.length}/{localPallets.length}
          </div>
        </div>
      </div>

      {/* Vehicle Info */}
      <Card title="🚚 Транспортное средство">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-3">
            <Truck className="h-10 w-10 text-primary" />
            <div>
              <p className="font-medium text-gray-800">
                {trip.vehicle.brand} {trip.vehicle.model}
              </p>
              <p className="text-sm text-gray-500">{trip.vehicle.licensePlate}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Вместимость</p>
            <p className="font-bold text-gray-800">
              {trip.vehicle.maxWeight} кг / {trip.vehicle.maxVolume} м³
            </p>
          </div>
        </div>
      </Card>

      {/* Capacity Gauge */}
      <Card>
        <CapacityGauge 
          usedWeight={totalWeight}
          maxWeight={trip.vehicle.maxWeight}
          usedVolume={totalVolume}
          maxVolume={trip.vehicle.maxVolume}
        />
      </Card>

      {/* Loading Zones (LIFO) */}
      <div className="space-y-4">
        {farZonePallets.length > 0 && (
          <div className="rounded-xl overflow-hidden">
            <div className="bg-purple-600 text-white px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Package className="h-5 w-5 mr-2" />
                  <span className="font-bold">ДАЛЬНЯЯ ЗОНА</span>
                </div>
                <span className="bg-purple-700 px-2 py-1 rounded-lg text-sm">
                  {farZonePallets.filter(p => p.isLoaded).length}/{farZonePallets.length}
                </span>
              </div>
              <p className="text-xs text-purple-200 mt-1">Грузится ПЕРВОЙ (в дальний конец)</p>
            </div>
            
            <div className="bg-purple-50 p-4 space-y-3">
              {farZonePallets.map(pallet => (
                <PalletCard 
                  key={pallet.id}
                  pallet={pallet}
                  onLoad={handleLoadPallet}
                  isLoaded={pallet.isLoaded}
                />
              ))}
            </div>
          </div>
        )}

        {midZonePallets.length > 0 && (
          <div className="rounded-xl overflow-hidden">
            <div className="bg-blue-600 text-white px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Package className="h-5 w-5 mr-2" />
                  <span className="font-bold">СРЕДНЯЯ ЗОНА</span>
                </div>
                <span className="bg-blue-700 px-2 py-1 rounded-lg text-sm">
                  {midZonePallets.filter(p => p.isLoaded).length}/{midZonePallets.length}
                </span>
              </div>
              <p className="text-xs text-blue-200 mt-1">Грузится ВТОРОЙ</p>
            </div>
            
            <div className="bg-blue-50 p-4 space-y-3">
              {midZonePallets.map(pallet => (
                <PalletCard 
                  key={pallet.id}
                  pallet={pallet}
                  onLoad={handleLoadPallet}
                  isLoaded={pallet.isLoaded}
                />
              ))}
            </div>
          </div>
        )}

        {nearZonePallets.length > 0 && (
          <div className="rounded-xl overflow-hidden">
            <div className="bg-green-600 text-white px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Package className="h-5 w-5 mr-2" />
                  <span className="font-bold">БЛИЖНЯЯ ЗОНА</span>
                </div>
                <span className="bg-green-700 px-2 py-1 rounded-lg text-sm">
                  {nearZonePallets.filter(p => p.isLoaded).length}/{nearZonePallets.length}
                </span>
              </div>
              <p className="text-xs text-green-200 mt-1">Грузится ПОСЛЕДНЕЙ (у выхода)</p>
            </div>
            
            <div className="bg-green-50 p-4 space-y-3">
              {nearZonePallets.map(pallet => (
                <PalletCard 
                  key={pallet.id}
                  pallet={pallet}
                  onLoad={handleLoadPallet}
                  isLoaded={pallet.isLoaded}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Complete Button */}
      {allLoaded && (
        <button
          onClick={handleCompleteLoading}
          disabled={completeLoading.isPending}
          className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
        >
          {completeLoading.isPending ? 'Отправка...' : '🚀 Погрузка завершена - Отправить в путь'}
        </button>
      )}
    </div>
  )
}

export default DriverLoading
