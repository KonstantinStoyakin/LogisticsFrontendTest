import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, Package, CheckCircle, Truck } from 'lucide-react'
import Card from '@/components/common/Card'
import StatusBadge from '@/components/common/StatusBadge'
import toast from 'react-hot-toast'

const DriverTrip = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  
  const [trip, setTrip] = useState({
    id: id,
    loadingCity: 'Москва',
    cities: ['Тула', 'Орел', 'Елец'],
    currentCity: 'Тула',
    vehicle: 'ГАЗель NEXT А123БВ',
    bales: [
      { id: '1', number: '1245', destination: 'Елец', status: 'in_transit' },
      { id: '2', number: '1246', destination: 'Елец', status: 'in_transit' },
      { id: '3', number: '1247', destination: 'Орел', status: 'in_transit' },
      { id: '4', number: '1248', destination: 'Орел', status: 'in_transit' },
      { id: '5', number: '1249', destination: 'Тула', status: 'in_transit' },
    ]
  })

  const [unloading, setUnloading] = useState<Record<string, boolean>>({})

  const handleArrive = (city: string) => {
    toast.success(`Прибыли в ${city}`)
    setTrip({...trip, currentCity: city})
  }

  const handleUnload = (baleId: string) => {
    setUnloading({...unloading, [baleId]: true})
    toast.success('Тюк выгружен')
  }

  const handleCompleteCity = (city: string) => {
    const nextCityIndex = trip.cities.indexOf(city) + 1
    if (nextCityIndex < trip.cities.length) {
      setTrip({...trip, currentCity: trip.cities[nextCityIndex]})
      toast.success(`Можно ехать в ${trip.cities[nextCityIndex]}`)
    } else {
      toast.success('Рейс завершен!')
      navigate('/driver/dashboard')
    }
  }

  const balesForCurrentCity = trip.bales.filter(b => b.destination === trip.currentCity)
  const allUnloaded = balesForCurrentCity.every(b => unloading[b.id])

  return (
    <div className="space-y-6 pb-10">
      <button 
        onClick={() => navigate('/driver/dashboard')}
        className="flex items-center text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-5 w-5 mr-2" />
        Назад к рейсам
      </button>

      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">Рейс #{id}</h1>
          <p className="text-gray-600">{trip.loadingCity} → {trip.cities.join(' → ')}</p>
        </div>
        <StatusBadge status="В пути" type="info" />
      </div>

      <Card title="🚚 Транспорт">
        <div className="flex items-center space-x-3">
          <Truck className="h-8 w-8 text-primary" />
          <div>
            <p className="font-medium">{trip.vehicle}</p>
            <p className="text-sm text-gray-600">Всего тюков: {trip.bales.length}</p>
          </div>
        </div>
      </Card>

      {/* Текущий город */}
      <Card title={`📍 Текущий город: ${trip.currentCity}`}>
        <div className="space-y-4">
          <div className="bg-yellow-50 p-4 rounded-lg border-2 border-yellow-200">
            <h3 className="font-medium mb-3">К выгрузке:</h3>
            {balesForCurrentCity.length > 0 ? (
              balesForCurrentCity.map(bale => (
                <div key={bale.id} className="flex items-center justify-between py-2 border-b border-yellow-100 last:border-0">
                  <div className="flex items-center">
                    <Package className="h-4 w-4 text-gray-500 mr-2" />
                    <span>Тюк №{bale.number}</span>
                  </div>
                  {unloading[bale.id] ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <button
                      onClick={() => handleUnload(bale.id)}
                      className="bg-primary text-white px-4 py-1 rounded text-sm"
                    >
                      Выгрузить
                    </button>
                  )}
                </div>
              ))
            ) : (
              <p className="text-gray-500">Нет тюков для выгрузки</p>
            )}
          </div>

          {!balesForCurrentCity.length || allUnloaded ? (
            <button
              onClick={() => handleCompleteCity(trip.currentCity)}
              className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700"
            >
              {trip.currentCity === trip.cities[trip.cities.length-1] 
                ? '🏁 Завершить рейс' 
                : `🚚 Едем в ${trip.cities[trip.cities.indexOf(trip.currentCity) + 1]}`}
            </button>
          ) : (
            <button
              onClick={() => handleArrive(trip.currentCity)}
              className="w-full bg-yellow-600 text-white py-3 rounded-lg font-medium hover:bg-yellow-700"
            >
              ✅ Отметить прибытие
            </button>
          )}
        </div>
      </Card>

      {/* Следующие города */}
      <Card title="🗺️ Оставшиеся города">
        <div className="space-y-2">
          {trip.cities
            .filter(c => c !== trip.currentCity)
            .map((city) => (
              <div key={city} className="flex items-center p-2 bg-gray-50 rounded-lg">
                <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                <span>{city}</span>
                <span className="ml-auto text-sm text-gray-500">
                  {trip.bales.filter(b => b.destination === city).length} тюков
                </span>
              </div>
            ))}
        </div>
      </Card>
    </div>
  )
}

export default DriverTrip
