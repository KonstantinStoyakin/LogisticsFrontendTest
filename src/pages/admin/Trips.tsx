// src/pages/admin/Trips.tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Eye, Truck, MapPin, Plus, Filter } from 'lucide-react'
import Card from '@/components/common/Card'
import StatusBadge from '@/components/common/StatusBadge'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useTrips } from '@/hooks/api/useTrips'

const AdminTrips = () => {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  
  const { data: trips = [], isLoading, error } = useTrips()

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

  const filteredTrips = trips.filter(trip => {
    const matchesSearch = trip.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          trip.driverId.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || trip.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const activeTrips = trips.filter(t => t.status !== 'completed').length
  const completedTrips = trips.filter(t => t.status === 'completed').length

  if (isLoading) {
    return <LoadingSpinner />
  }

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
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Рейсы</h1>
          <p className="text-gray-600">Управление всеми рейсами</p>
        </div>
        <button
          onClick={() => navigate('/admin/trips/new')}
          className="bg-primary text-white px-5 py-2.5 rounded-xl hover:bg-primary-dark transition-colors flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Новый рейс
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4">
          <div className="text-2xl font-bold text-blue-900">{trips.length}</div>
          <div className="text-sm text-blue-600">Всего рейсов</div>
        </div>
        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-4">
          <div className="text-2xl font-bold text-yellow-900">{activeTrips}</div>
          <div className="text-sm text-yellow-600">Активных</div>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4">
          <div className="text-2xl font-bold text-green-900">{completedTrips}</div>
          <div className="text-sm text-green-600">Завершено</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Поиск по номеру рейса или водителю..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-white"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Filter className="h-5 w-5 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-white"
          >
            <option value="all">Все статусы</option>
            <option value="loading">Погрузка</option>
            <option value="in_transit">В пути</option>
            <option value="unloading">Разгрузка</option>
            <option value="completed">Завершенные</option>
          </select>
        </div>
      </div>

      {/* Trips List */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Номер</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Маршрут</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Транспорт</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Водитель</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Стоимость</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Статус</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">Действия</th>
              </tr>
            </thead>
            <tbody>
              {filteredTrips.map((trip) => (
                <tr key={trip.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-4">
                    <span className="font-medium text-gray-800">{trip.id}</span>
                    <p className="text-xs text-gray-500">
                      {new Date(trip.createdAt).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="h-4 w-4 mr-1 text-gray-400" />
                      <span>{trip.route.distance} км</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center">
                      <Truck className="h-4 w-4 mr-2 text-gray-400" />
                      <span className="text-sm">{trip.vehicle.brand} {trip.vehicle.model}</span>
                    </div>
                    <p className="text-xs text-gray-500">{trip.vehicle.licensePlate}</p>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm text-gray-600">{trip.driverId}</span>
                  </td>
                  <td className="py-4 px-4">
                    {trip.costEstimate ? (
                      <span className="font-medium text-gray-800">
                        {Math.round(trip.costEstimate.totalCost).toLocaleString()} ₽
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    <StatusBadge 
                      status={getStatusText(trip.status)} 
                      type={getStatusType(trip.status)} 
                    />
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => navigate(`/admin/trip/${trip.id}`)}
                      className="inline-flex items-center px-3 py-1.5 text-sm text-primary hover:bg-primary/10 rounded-lg transition-colors"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Просмотр
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredTrips.length === 0 && (
            <div className="text-center py-12">
              <Truck className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Рейсы не найдены</p>
              <button
                onClick={() => navigate('/admin/trips/new')}
                className="mt-3 text-primary hover:text-primary-dark"
              >
                Создать новый рейс
              </button>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

export default AdminTrips
