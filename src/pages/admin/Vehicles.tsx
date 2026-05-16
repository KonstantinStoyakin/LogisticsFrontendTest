import { useState } from 'react'
import { Plus, Edit, Trash2, Truck, Fuel, Car, Hash, Weight, Box } from 'lucide-react'
import Card from '@/components/common/Card'
import StatusBadge from '@/components/common/StatusBadge'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useVehicles, useCreateVehicle, useUpdateVehicle, useDeleteVehicle } from '@/hooks/api/useVehicles'
import { Vehicle } from '@/types'
import toast from 'react-hot-toast'

const AdminVehicles = () => {
  const { data: vehicles = [], isLoading, error } = useVehicles()
  const createVehicle = useCreateVehicle()
  const updateVehicle = useUpdateVehicle()
  const deleteVehicle = useDeleteVehicle()

  const [showAddForm, setShowAddForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newVehicle, setNewVehicle] = useState<Partial<Vehicle>>({
    brand: '',
    model: '',
    licensePlate: '',
    maxWeight: 2000,
    maxVolume: 12,
    fuelConsumption: 12,
    status: 'free'
  })

  const handleAddVehicle = async () => {
    if (!newVehicle.brand || !newVehicle.model || !newVehicle.licensePlate) {
      toast.error('Заполните обязательные поля')
      return
    }

    await createVehicle.mutateAsync(newVehicle)
    setShowAddForm(false)
    resetForm()
  }

  const handleUpdateVehicle = async () => {
    if (!editingId || !newVehicle.brand || !newVehicle.model || !newVehicle.licensePlate) {
      toast.error('Заполните обязательные поля')
      return
    }

    await updateVehicle.mutateAsync({ id: editingId, data: newVehicle })
    setShowAddForm(false)
    setEditingId(null)
    resetForm()
  }

  const handleDeleteVehicle = async (id: string) => {
    if (window.confirm('Вы уверены, что хотите удалить это транспортное средство?')) {
      await deleteVehicle.mutateAsync(id)
    }
  }

  const handleEditVehicle = (vehicle: Vehicle) => {
    setEditingId(vehicle.id)
    setNewVehicle(vehicle)
    setShowAddForm(true)
  }

  const resetForm = () => {
    setNewVehicle({
      brand: '',
      model: '',
      licensePlate: '',
      maxWeight: 2000,
      maxVolume: 12,
      fuelConsumption: 12,
      status: 'free'
    })
  }

  if (isLoading) return <LoadingSpinner />
  
  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Ошибка загрузки данных</p>
        <button onClick={() => window.location.reload()} className="mt-4 text-primary">
          Попробовать снова
        </button>
      </div>
    )
  }

  const freeVehicles = vehicles.filter(v => v.status === 'free').length
  const busyVehicles = vehicles.filter(v => v.status === 'busy').length

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Автопарк</h1>
          <p className="text-gray-600">Управление транспортными средствами</p>
        </div>
        <button
          onClick={() => {
            setEditingId(null)
            resetForm()
            setShowAddForm(true)
          }}
          className="bg-primary text-white px-5 py-2.5 rounded-xl hover:bg-primary-dark transition-colors flex items-center"
          disabled={createVehicle.isPending}
        >
          <Plus className="h-5 w-5 mr-2" />
          Добавить транспорт
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4">
          <div className="text-2xl font-bold text-blue-900">{vehicles.length}</div>
          <div className="text-sm text-blue-600">Всего ТС</div>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4">
          <div className="text-2xl font-bold text-green-900">{freeVehicles}</div>
          <div className="text-sm text-green-600">Свободно</div>
        </div>
        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-4">
          <div className="text-2xl font-bold text-yellow-900">{busyVehicles}</div>
          <div className="text-sm text-yellow-600">В рейсе</div>
        </div>
      </div>

      {/* Add/Edit Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingId ? 'Редактировать транспорт' : 'Новое транспортное средство'}
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  <span className="flex items-center">
                    <Car className="h-4 w-4 mr-1" />
                    Марка *
                  </span>
                </label>
                <input
                  type="text"
                  placeholder="Например: ГАЗ, Ford, Mercedes-Benz"
                  value={newVehicle.brand}
                  onChange={(e) => setNewVehicle({...newVehicle, brand: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">
                  <span className="flex items-center">
                    <Truck className="h-4 w-4 mr-1" />
                    Модель *
                  </span>
                </label>
                <input
                  type="text"
                  placeholder="Например: ГАЗель NEXT, Transit"
                  value={newVehicle.model}
                  onChange={(e) => setNewVehicle({...newVehicle, model: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">
                  <span className="flex items-center">
                    <Hash className="h-4 w-4 mr-1" />
                    Госномер *
                  </span>
                </label>
                <input
                  type="text"
                  placeholder="Например: А123БВ 77"
                  value={newVehicle.licensePlate}
                  onChange={(e) => setNewVehicle({...newVehicle, licensePlate: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">
                  <span className="flex items-center">
                    <Weight className="h-4 w-4 mr-1" />
                    Грузоподъемность (кг)
                  </span>
                </label>
                <input
                  type="number"
                  value={newVehicle.maxWeight}
                  onChange={(e) => setNewVehicle({...newVehicle, maxWeight: Number(e.target.value)})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">
                  <span className="flex items-center">
                    <Box className="h-4 w-4 mr-1" />
                    Объем кузова (м³)
                  </span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={newVehicle.maxVolume}
                  onChange={(e) => setNewVehicle({...newVehicle, maxVolume: Number(e.target.value)})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">
                  <span className="flex items-center">
                    <Fuel className="h-4 w-4 mr-1" />
                    Расход топлива (л/100км)
                  </span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={newVehicle.fuelConsumption}
                  onChange={(e) => setNewVehicle({...newVehicle, fuelConsumption: Number(e.target.value)})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={editingId ? handleUpdateVehicle : handleAddVehicle}
                disabled={createVehicle.isPending || updateVehicle.isPending}
                className="flex-1 bg-primary text-white py-2.5 rounded-xl hover:bg-primary-dark disabled:opacity-50"
              >
                {createVehicle.isPending || updateVehicle.isPending ? 'Сохранение...' : (editingId ? 'Сохранить' : 'Добавить')}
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

      {/* Vehicles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {vehicles.map((vehicle) => (
          <Card key={vehicle.id}>
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-3">
                  <div className="bg-primary/10 p-3 rounded-xl">
                    <Truck className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800">{vehicle.brand} {vehicle.model}</h3>
                    <p className="text-sm text-gray-500">{vehicle.licensePlate}</p>
                  </div>
                </div>
                <StatusBadge 
                  status={vehicle.status === 'free' ? 'Свободен' : 'В рейсе'} 
                  type={vehicle.status === 'free' ? 'success' : 'warning'} 
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center">
                  <Weight className="h-4 w-4 text-gray-400 mr-2" />
                  <span>{vehicle.maxWeight} кг</span>
                </div>
                <div className="flex items-center">
                  <Box className="h-4 w-4 text-gray-400 mr-2" />
                  <span>{vehicle.maxVolume} м³</span>
                </div>
                <div className="flex items-center col-span-2">
                  <Fuel className="h-4 w-4 text-gray-400 mr-2" />
                  <span>{vehicle.fuelConsumption} л/100км</span>
                </div>
              </div>

              <div className="flex space-x-2 pt-2">
                <button 
                  onClick={() => handleEditVehicle(vehicle)}
                  className="flex-1 flex items-center justify-center px-3 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50"
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Изменить
                </button>
                <button 
                  onClick={() => handleDeleteVehicle(vehicle.id)}
                  disabled={deleteVehicle.isPending}
                  className="flex-1 flex items-center justify-center px-3 py-2 border border-red-200 text-red-600 rounded-xl text-sm hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Удалить
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

export default AdminVehicles
