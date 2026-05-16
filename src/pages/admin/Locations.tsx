// src/pages/admin/Locations.tsx
import { useState } from 'react'
import { Plus, Edit, Trash2, MapPin, Search } from 'lucide-react'
import Card from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useLocations, useCreateLocation, useUpdateLocation, useDeleteLocation } from '@/hooks/api/useLocations'
import { Location } from '@/types'
import toast from 'react-hot-toast'

const AdminLocations = () => {
  const { data: locations = [], isLoading, error } = useLocations()
  const createLocation = useCreateLocation()
  const updateLocation = useUpdateLocation()
  const deleteLocation = useDeleteLocation()

  const [showAddForm, setShowAddForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newLocation, setNewLocation] = useState<Partial<Location>>({
    city: '',
    address: ''
  })

  const handleAddLocation = async () => {
    if (!newLocation.city || !newLocation.address) {
      toast.error('Заполните все поля')
      return
    }

    await createLocation.mutateAsync(newLocation)
    setShowAddForm(false)
    setEditingId(null)
    setNewLocation({ city: '', address: '' })
  }

  const handleUpdateLocation = async () => {
    if (!editingId || !newLocation.city || !newLocation.address) {
      toast.error('Заполните все поля')
      return
    }

    await updateLocation.mutateAsync({ id: editingId, data: newLocation })
    setShowAddForm(false)
    setEditingId(null)
    setNewLocation({ city: '', address: '' })
  }

  const handleDeleteLocation = async (id: string) => {
    if (window.confirm('Вы уверены, что хотите удалить эту локацию?')) {
      await deleteLocation.mutateAsync(id)
    }
  }

  const handleEditLocation = (location: Location) => {
    setEditingId(location.id)
    setNewLocation(location)
    setShowAddForm(true)
  }

  const filteredLocations = locations.filter(loc =>
    loc.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loc.address.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const groupedLocations = filteredLocations.reduce((acc, loc) => {
    if (!acc[loc.city]) {
      acc[loc.city] = []
    }
    acc[loc.city].push(loc)
    return acc
  }, {} as Record<string, Location[]>)

  if (isLoading) return <LoadingSpinner />
  
  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Ошибка загрузки локаций</p>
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
          <h1 className="text-2xl font-bold text-gray-800">Локации</h1>
          <p className="text-gray-600">Управление пунктами погрузки и выгрузки</p>
        </div>
        <button
          onClick={() => {
            setEditingId(null)
            setNewLocation({ city: '', address: '' })
            setShowAddForm(true)
          }}
          className="bg-primary text-white px-5 py-2.5 rounded-xl hover:bg-primary-dark transition-colors flex items-center"
          disabled={createLocation.isPending}
        >
          <Plus className="h-5 w-5 mr-2" />
          Добавить локацию
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <input
          type="text"
          placeholder="Поиск по городу или адресу..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-white"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5">
          <div className="text-3xl font-bold text-blue-900">{locations.length}</div>
          <div className="text-sm text-blue-600">Всего локаций</div>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-5">
          <div className="text-3xl font-bold text-green-900">{Object.keys(groupedLocations).length}</div>
          <div className="text-sm text-green-600">Городов</div>
        </div>
      </div>

      {/* Add/Edit Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">
              {editingId ? 'Редактировать локацию' : 'Новая локация'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Город *</label>
                <input
                  type="text"
                  placeholder="Например: Москва"
                  value={newLocation.city}
                  onChange={(e) => setNewLocation({...newLocation, city: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Адрес *</label>
                <input
                  type="text"
                  placeholder="Например: ул. Ленина, 15, склад №3"
                  value={newLocation.address}
                  onChange={(e) => setNewLocation({...newLocation, address: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={editingId ? handleUpdateLocation : handleAddLocation}
                disabled={createLocation.isPending || updateLocation.isPending}
                className="flex-1 bg-primary text-white py-2.5 rounded-xl hover:bg-primary-dark disabled:opacity-50"
              >
                {createLocation.isPending || updateLocation.isPending ? 'Сохранение...' : (editingId ? 'Сохранить' : 'Добавить')}
              </button>
              <button
                onClick={() => {
                  setShowAddForm(false)
                  setEditingId(null)
                }}
                className="flex-1 border border-gray-200 py-2.5 rounded-xl hover:bg-gray-50"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Locations by City */}
      <div className="space-y-4">
        {Object.entries(groupedLocations).map(([city, cityLocations]) => (
          <Card key={city} title={`📍 ${city} (${cityLocations.length})`}>
            <div className="space-y-3">
              {cityLocations.map((location) => (
                <div key={location.id} className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <MapPin className="h-5 w-5 text-primary mt-1" />
                      <div>
                        <p className="font-medium text-gray-800">{location.address}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          Добавлено: {new Date(location.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleEditLocation(location)}
                        className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                        title="Редактировать"
                      >
                        <Edit className="h-4 w-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleDeleteLocation(location.id)}
                        disabled={deleteLocation.isPending}
                        className="p-2 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-50"
                        title="Удалить"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}

        {filteredLocations.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl">
            <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Локации не найдены</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminLocations
