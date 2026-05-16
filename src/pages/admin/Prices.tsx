// src/pages/admin/Prices.tsx
import { useState } from 'react'
import { Plus, Edit, Trash2, Fuel, DollarSign, Route } from 'lucide-react'
import Card from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { pricesApi } from '@/api/requests'
import { PriceReference } from '@/types'
import toast from 'react-hot-toast'

const AdminPrices = () => {
  const queryClient = useQueryClient()
  
  // Fetch prices
  const { data: prices = [], isLoading, error } = useQuery({
    queryKey: ['prices'],
    queryFn: pricesApi.getAll,
  })

  // Create mutation
  const createPrice = useMutation({
    mutationFn: pricesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prices'] })
      toast.success('Запись добавлена')
    },
    onError: () => {
      toast.error('Ошибка при добавлении записи')
    },
  })

  // Update mutation
  const updatePrice = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<PriceReference> }) => 
      pricesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prices'] })
      toast.success('Запись обновлена')
    },
    onError: () => {
      toast.error('Ошибка при обновлении записи')
    },
  })

  // Delete mutation
  const deletePrice = useMutation({
    mutationFn: pricesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prices'] })
      toast.success('Запись удалена')
    },
    onError: () => {
      toast.error('Ошибка при удалении записи')
    },
  })

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newPrice, setNewPrice] = useState<Partial<PriceReference>>({
    name: '',
    type: 'fuel',
    value: 0,
    unit: '₽/л',
    description: ''
  })

  const handleSubmit = async () => {
    if (!newPrice.name || !newPrice.priceValue) {
      toast.error('Заполните обязательные поля')
      return
    }

    if (editingId) {
      await updatePrice.mutateAsync({ id: editingId, data: newPrice })
    } else {
      await createPrice.mutateAsync(newPrice)
    }
    
    setShowForm(false)
    setEditingId(null)
    setNewPrice({ name: '', type: 'fuel', value: 0, unit: '₽/л', description: '' })
  }

  const handleDelete = async (id: string) => {
    if (window.confirm('Вы уверены, что хотите удалить эту запись?')) {
      await deletePrice.mutateAsync(id)
    }
  }

  const getIcon = (type: string) => {
    switch(type) {
      case 'fuel': return <Fuel className="h-5 w-5" />
      case 'toll': return <Route className="h-5 w-5" />
      default: return <DollarSign className="h-5 w-5" />
    }
  }

  const getTypeColor = (type: string) => {
    switch(type) {
      case 'fuel': return 'bg-blue-100 text-blue-700'
      case 'toll': return 'bg-orange-100 text-orange-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const getTypeName = (type: string) => {
    switch(type) {
      case 'fuel': return 'Топливо'
      case 'toll': return 'Платная дорога'
      default: return 'Прочее'
    }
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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Справочник цен</h1>
          <p className="text-gray-600">Цены на топливо, платные дороги и прочее</p>
        </div>
        <button
          onClick={() => {
            setEditingId(null)
            setNewPrice({ name: '', type: 'fuel', value: 0, unit: '₽/л', description: '' })
            setShowForm(true)
          }}
          className="bg-primary text-white px-5 py-2.5 rounded-xl hover:bg-primary-dark flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Добавить запись
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="text-2xl font-bold">{prices.length}</div>
          <div className="text-sm text-gray-500">Всего записей</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="text-2xl font-bold text-blue-600">
            {prices.filter(p => p.type === 'fuel').length}
          </div>
          <div className="text-sm text-gray-500">Топливо</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="text-2xl font-bold text-orange-600">
            {prices.filter(p => p.type === 'toll').length}
          </div>
          <div className="text-sm text-gray-500">Платные дороги</div>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">
              {editingId ? 'Редактировать запись' : 'Новая запись'}
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Название *</label>
                <input
                  type="text"
                  placeholder="Например: Дизельное топливо"
                  value={newPrice.name}
                  onChange={(e) => setNewPrice({...newPrice, name: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Тип</label>
                <select
                  value={newPrice.type}
                  onChange={(e) => setNewPrice({
                    ...newPrice, 
                    type: e.target.value as 'fuel' | 'toll' | 'other',
                    unit: e.target.value === 'fuel' ? '₽/л' : '₽'
                  })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                >
                  <option value="fuel">Топливо</option>
                  <option value="toll">Платная дорога</option>
                  <option value="other">Прочее</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Значение *</label>
                <input
                  type="number"
                  step="0.01"
                  value={newPrice.priceValue}
                  onChange={(e) => setNewPrice({...newPrice, value: Number(e.target.value)})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Единица измерения</label>
                <input
                  type="text"
                  value={newPrice.unit}
                  onChange={(e) => setNewPrice({...newPrice, unit: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Описание</label>
                <textarea
                  value={newPrice.description}
                  onChange={(e) => setNewPrice({...newPrice, description: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                  rows={2}
                />
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button 
                onClick={handleSubmit}
                disabled={createPrice.isPending || updatePrice.isPending}
                className="flex-1 bg-primary text-white py-2.5 rounded-xl disabled:opacity-50"
              >
                {(createPrice.isPending || updatePrice.isPending) ? 'Сохранение...' : (editingId ? 'Сохранить' : 'Добавить')}
              </button>
              <button onClick={() => setShowForm(false)} className="flex-1 border border-gray-200 py-2.5 rounded-xl">
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prices Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {prices.map((price) => (
          <Card key={price.id}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className={`p-2 rounded-lg ${getTypeColor(price.type)}`}>
                  {getIcon(price.type)}
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${getTypeColor(price.type)}`}>
                  {getTypeName(price.type)}
                </span>
              </div>
              <div className="flex space-x-1">
                <button
                  onClick={() => {
                    setEditingId(price.id)
                    setNewPrice(price)
                    setShowForm(true)
                  }}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <Edit className="h-4 w-4 text-gray-500" />
                </button>
                <button
                  onClick={() => handleDelete(price.id)}
                  disabled={deletePrice.isPending}
                  className="p-1 hover:bg-red-100 rounded disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </button>
              </div>
            </div>
            
            <h3 className="font-medium text-gray-800 mb-1">{price.name}</h3>
            <div className="text-2xl font-bold text-primary mb-2">
              {price.priceValue.toLocaleString()} {price.unit}
            </div>
            {price.description && (
              <p className="text-sm text-gray-500">{price.description}</p>
            )}
            <p className="text-xs text-gray-400 mt-2">
              Обновлено: {new Date(price.updatedAt).toLocaleString()}
            </p>
          </Card>
        ))}
        
        {prices.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white rounded-xl">
            <DollarSign className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Нет записей в справочнике</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminPrices
