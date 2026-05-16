import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Package, X, Save, Fuel, DollarSign, Route as RouteIcon } from 'lucide-react'
import Card from '@/components/common/Card'
import CapacityGauge from '@/components/common/CapacityGauge'
import CostEstimator from '@/components/common/CostEstimator'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useCreateTrip } from '@/hooks/api/useTrips'
import { useVehicles } from '@/hooks/api/useVehicles'
import { useLocations } from '@/hooks/api/useLocations'
import { useWarehousePallets } from '@/hooks/api/useWarehouse'
import { PalletPlace, TripStop, WarehousePallet } from '@/types'
import toast from 'react-hot-toast'

const AdminTripNew = () => {
  const navigate = useNavigate()
  const createTrip = useCreateTrip()
  const { data: vehicles = [], isLoading: vehiclesLoading } = useVehicles()
  const { data: locations = [], isLoading: locationsLoading } = useLocations()
  const { data: warehousePallets = [], isLoading: warehouseLoading } = useWarehousePallets()
  
  const [currentStep, setCurrentStep] = useState(1)
  
  // Step 1: Route
  const [selectedLoadingLocation, setSelectedLoadingLocation] = useState<string>('')
  const [selectedDestinationLocations, setSelectedDestinationLocations] = useState<string[]>([])
  const [manualDistance, setManualDistance] = useState<number>(0)
  const [fuelPrice, setFuelPrice] = useState<number>(55)
  const [tollCost, setTollCost] = useState<number>(0)
  
  // Step 2: Vehicle & Driver
  const [selectedVehicle, setSelectedVehicle] = useState<string>('')
  const [selectedDriver, setSelectedDriver] = useState('')
  
  // Step 3: Pallets
  const [selectedPallets, setSelectedPallets] = useState<string[]>([])
  const [pallets, setPallets] = useState<PalletPlace[]>([])
  
  const isLoading = vehiclesLoading || locationsLoading || warehouseLoading

  const totalWeight = pallets.reduce((sum, p) => sum + p.weight, 0)
  const totalVolume = pallets.reduce((sum, p) => sum + p.volume, 0)
  
  const selectedVehicleData = vehicles.find(v => v.id === selectedVehicle)
  
  const calculateFuelCost = () => {
    if (!selectedVehicleData) return 0
    const fuelConsumed = (manualDistance / 100) * selectedVehicleData.fuelConsumption
    return fuelConsumed * fuelPrice
  }
  
  const fuelCost = calculateFuelCost()
  const totalCost = fuelCost + tollCost
  const fuelConsumed = selectedVehicleData ? (manualDistance / 100) * selectedVehicleData.fuelConsumption : 0

  const handleAddDestination = (locationId: string) => {
    if (locationId && !selectedDestinationLocations.includes(locationId)) {
      setSelectedDestinationLocations([...selectedDestinationLocations, locationId])
    }
  }

  const handleRemoveDestination = (index: number) => {
    setSelectedDestinationLocations(selectedDestinationLocations.filter((_, i) => i !== index))
  }

  const handleAddWarehousePallet = (warehousePallet: WarehousePallet) => {
    if (selectedPallets.includes(warehousePallet.id)) return

    const newPallet: PalletPlace = {
      id: `p${Date.now()}`,
      type: 'pallet',
      name: warehousePallet.name,
      weight: warehousePallet.totalWeight,
      dimensions: warehousePallet.dimensions,
      volume: warehousePallet.totalVolume,
      items: warehousePallet.items.map(item => ({
        id: item.productId,
        name: item.productName,
        quantity: item.quantity,
        unit: item.unit
      })),
      destinationLocationId: warehousePallet.destinationLocationId,
      isLoaded: false,
      isDelivered: false,
      warehousePalletId: warehousePallet.id
    }

    const newWeight = totalWeight + newPallet.weight
    const newVolume = totalVolume + newPallet.volume

    if (selectedVehicleData) {
      if (newWeight > selectedVehicleData.maxWeight) {
        toast.error(`Превышение грузоподъемности! Максимум ${selectedVehicleData.maxWeight} кг`)
        return
      }
      if (newVolume > selectedVehicleData.maxVolume) {
        toast.error(`Превышение объема! Максимум ${selectedVehicleData.maxVolume} м³`)
        return
      }
    }

    setPallets([...pallets, newPallet])
    setSelectedPallets([...selectedPallets, warehousePallet.id])
    toast.success('Груз добавлен')
  }

  const handleRemovePallet = (palletId: string) => {
    const pallet = pallets.find(p => p.id === palletId)
    setPallets(pallets.filter(p => p.id !== palletId))
    if (pallet?.warehousePalletId) {
      setSelectedPallets(selectedPallets.filter(id => id !== pallet.warehousePalletId))
    }
  }

  const handleCreateTrip = async () => {
    if (!selectedLoadingLocation || selectedDestinationLocations.length === 0) {
      toast.error('Выберите маршрут')
      return
    }
    if (!selectedVehicle || !selectedDriver) {
      toast.error('Выберите транспорт и водителя')
      return
    }
    if (pallets.length === 0) {
      toast.error('Добавьте грузы')
      return
    }

    const stops: TripStop[] = selectedDestinationLocations.map(locId => ({
      locationId: locId,
      status: 'pending',
      palletsToDeliver: pallets.filter(p => p.destinationLocationId === locId).map(p => p.id),
      palletsDelivered: []
    }))

    const tripData = {
      route: {
        id: `r${Date.now()}`,
        loadingLocationId: selectedLoadingLocation,
        destinationLocationIds: selectedDestinationLocations,
        distance: manualDistance,
        fuelPrice,
        tollCost
      },
      vehicleId: selectedVehicle,
      driverId: selectedDriver,
      pallets,
      status: 'loading' as const,
      currentStopIndex: 0,
      stops,
      costEstimate: {
        distance: manualDistance,
        fuelCost,
        tollCost,
        totalCost,
        fuelConsumed,
        fuelPrice
      }
    }

    try {
      await createTrip.mutateAsync(tripData)
      navigate('/admin/trips')
    } catch (error) {
      // Ошибка уже обработана в мутации
    }
  }

  const canProceed = () => {
    switch(currentStep) {
      case 1: return selectedLoadingLocation && selectedDestinationLocations.length > 0 && manualDistance > 0
      case 2: return selectedVehicle && selectedDriver
      case 3: return pallets.length > 0
      default: return false
    }
  }

  const getLocationName = (locationId: string) => {
    const location = locations.find(l => l.id === locationId)
    return location ? `${location.city}, ${location.address}` : locationId
  }

  if (isLoading) return <LoadingSpinner />

  const availablePallets = warehousePallets.filter(
    wp => !selectedPallets.includes(wp.id) && 
    selectedDestinationLocations.includes(wp.destinationLocationId)
  )

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      <button 
        onClick={() => navigate('/admin/trips')}
        className="flex items-center text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-5 w-5 mr-2" />
        Назад к рейсам
      </button>
      
      <h1 className="text-2xl font-bold text-gray-800">Создание нового рейса</h1>
      
      {/* Steps */}
      <div className="flex items-center justify-between">
        {[1, 2, 3].map((step) => (
          <div key={step} className="flex items-center flex-1">
            <div 
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                currentStep >= step 
                  ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                  : 'bg-gray-200 text-gray-500'
              }`}
            >
              {step}
            </div>
            {step < 3 && (
              <div className={`flex-1 h-1 mx-3 rounded-full transition-all ${
                currentStep > step ? 'bg-primary' : 'bg-gray-200'
              }`} />
            )}
          </div>
        ))}
      </div>
      
      {/* Step 1: Route */}
      {currentStep === 1 && (
        <div className="space-y-4">
          <Card title="📍 Выберите пункт погрузки">
            <select
              value={selectedLoadingLocation}
              onChange={(e) => setSelectedLoadingLocation(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Выберите пункт погрузки</option>
              {locations.map(loc => (
                <option key={loc.id} value={loc.id}>
                  {loc.city} - {loc.address}
                </option>
              ))}
            </select>
          </Card>
          
          <Card title="🗺️ Пункты выгрузки (в порядке маршрута)">
            <div className="space-y-2 mb-3">
              {selectedDestinationLocations.map((locId, index) => (
                <div key={index} className="flex items-center space-x-2 p-3 bg-gray-50 rounded-xl">
                  <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs">
                    {index + 1}
                  </div>
                  <span className="flex-1">{getLocationName(locId)}</span>
                  {index === selectedDestinationLocations.length - 1 && (
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                      Конечный
                    </span>
                  )}
                  <button onClick={() => handleRemoveDestination(index)} className="text-red-500 p-1">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            
            <select
              value=""
              onChange={(e) => handleAddDestination(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Добавить пункт выгрузки</option>
              {locations
                .filter(l => !selectedDestinationLocations.includes(l.id) && l.id !== selectedLoadingLocation)
                .map(loc => (
                  <option key={loc.id} value={loc.id}>
                    {loc.city} - {loc.address}
                  </option>
                ))}
            </select>
          </Card>
          
          <Card title="📊 Параметры маршрута">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  <span className="flex items-center">
                    <RouteIcon className="h-4 w-4 mr-1" />
                    Расстояние (км) *
                  </span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="Общее расстояние маршрута в километрах"
                  value={manualDistance || ''}
                  onChange={(e) => setManualDistance(Number(e.target.value))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">
                  <span className="flex items-center">
                    <Fuel className="h-4 w-4 mr-1" />
                    Цена топлива (₽/л) *
                  </span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={fuelPrice || ''}
                  onChange={(e) => setFuelPrice(Number(e.target.value))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">
                  <span className="flex items-center">
                    <DollarSign className="h-4 w-4 mr-1" />
                    Стоимость платных дорог (₽)
                  </span>
                </label>
                <input
                  type="number"
                  value={tollCost || ''}
                  onChange={(e) => setTollCost(Number(e.target.value))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </Card>
        </div>
      )}
      
      {/* Step 2: Vehicle & Driver */}
      {currentStep === 2 && (
        <div className="space-y-4">
          <Card title="🚚 Выберите транспорт">
            <div className="space-y-3">
              {vehicles.filter(v => v.status === 'free').map((vehicle) => (
                <div
                  key={vehicle.id}
                  onClick={() => setSelectedVehicle(vehicle.id)}
                  className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    selectedVehicle === vehicle.id
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-primary/50'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-bold text-gray-800">{vehicle.brand} {vehicle.model}</div>
                      <div className="text-sm text-gray-500">{vehicle.licensePlate}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-500">Характеристики</div>
                      <div className="text-sm font-medium">{vehicle.maxWeight} кг / {vehicle.maxVolume} м³</div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500 mt-2">
                    Расход: {vehicle.fuelConsumption} л/100км
                  </div>
                </div>
              ))}
              {vehicles.filter(v => v.status === 'free').length === 0 && (
                <p className="text-center text-gray-500 py-4">Нет свободного транспорта</p>
              )}
            </div>
          </Card>
          
          <Card title="👨‍✈️ Назначить водителя">
            <select
              value={selectedDriver}
              onChange={(e) => setSelectedDriver(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Выберите водителя</option>
              <option value="driver1">Иванов И.И.</option>
              <option value="driver2">Петров П.П.</option>
              <option value="driver3">Сидоров С.С.</option>
            </select>
          </Card>
          
          {selectedVehicleData && manualDistance > 0 && (
            <Card title="💰 Предварительный расчет">
              <CostEstimator 
                distance={manualDistance}
                fuelConsumption={selectedVehicleData.fuelConsumption}
                fuelPrice={fuelPrice}
                tollCost={tollCost}
              />
            </Card>
          )}
        </div>
      )}
      
      {/* Step 3: Pallets */}
      {currentStep === 3 && selectedVehicleData && (
        <div className="space-y-4">
          <Card title="📦 Груз">
            <CapacityGauge 
              usedWeight={totalWeight}
              maxWeight={selectedVehicleData.maxWeight}
              usedVolume={totalVolume}
              maxVolume={selectedVehicleData.maxVolume}
            />
          </Card>
          
          {/* Selected Pallets */}
          <Card title="Выбранные грузы">
            <div className="space-y-3">
              {pallets.map(pallet => (
                <div key={pallet.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div>
                    <span className="font-medium">{pallet.name}</span>
                    <div className="text-sm text-gray-500">
                      {pallet.weight} кг · {pallet.volume.toFixed(2)} м³ · {getLocationName(pallet.destinationLocationId)}
                    </div>
                  </div>
                  <button 
                    onClick={() => handleRemovePallet(pallet.id)} 
                    className="text-red-500 p-1"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {pallets.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>Нет добавленных грузов</p>
                </div>
              )}
            </div>
          </Card>
          
          {/* Available Warehouse Pallets */}
          {availablePallets.length > 0 && (
            <Card title="Доступные паллеты со склада">
              <div className="space-y-3">
                {availablePallets.map(wp => (
                  <div key={wp.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-xl">
                    <div>
                      <span className="font-medium">{wp.name}</span>
                      <div className="text-sm text-gray-500">
                        {wp.totalWeight} кг · {wp.totalVolume.toFixed(2)} м³ · {getLocationName(wp.destinationLocationId)}
                      </div>
                    </div>
                    <button
                      onClick={() => handleAddWarehousePallet(wp)}
                      className="bg-primary text-white px-3 py-1 rounded text-sm hover:bg-primary-dark"
                    >
                      Добавить
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
      
      {/* Navigation Buttons */}
      <div className="flex justify-between pt-4">
        {currentStep > 1 && (
          <button onClick={() => setCurrentStep(currentStep - 1)} className="btn-secondary">
            Назад
          </button>
        )}
        
        {currentStep < 3 ? (
          <button
            onClick={() => setCurrentStep(currentStep + 1)}
            disabled={!canProceed()}
            className="btn-primary ml-auto"
          >
            Далее
          </button>
        ) : (
          <button
            onClick={handleCreateTrip}
            disabled={!canProceed() || createTrip.isPending}
            className="btn-primary ml-auto flex items-center"
          >
            {createTrip.isPending ? (
              <>Создание...</>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Создать рейс
              </>
            )}
          </button>
        )}
      </div>
    </div>
  )
}

export default AdminTripNew
