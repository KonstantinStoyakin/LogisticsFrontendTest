// src/pages/warehouse/WarehousePage.tsx
import { useState } from 'react'
import { Plus, Package, Printer, ChevronDown, ChevronUp, Search } from 'lucide-react'
import Card from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useWarehousePallets, useCreatePallet, useAddItemToPallet, usePrintPallet } from '@/hooks/api/useWarehouse'
import { useProducts } from '@/hooks/api/useProducts'
import { useLocations } from '@/hooks/api/useLocations'
import { WarehousePallet, Priority } from '@/types'
import toast from 'react-hot-toast'

const WarehousePage = () => {
  const { data: pallets = [], isLoading: palletsLoading, error } = useWarehousePallets()
  const { data: products = [], isLoading: productsLoading } = useProducts()
  const { data: locations = [] } = useLocations()
  
  const createPallet = useCreatePallet()
  const addItemToPallet = useAddItemToPallet()
  const printPallet = usePrintPallet()

  const [showForm, setShowForm] = useState(false)
  const [expandedPallet, setExpandedPallet] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<string>('all')
  
  const [newPallet, setNewPallet] = useState({
    name: '',
    destinationLocationId: '',
    priority: 'green' as Priority,
    deadline: ''
  })

  const [addingItemTo, setAddingItemTo] = useState<string | null>(null)
  const [newItem, setNewItem] = useState({ productId: '', quantity: 1 })

  const isLoading = palletsLoading || productsLoading

  const getPriorityColor = (priority: Priority) => {
    switch(priority) {
      case 'red': return 'bg-red-100 text-red-700 border-red-300'
      case 'yellow': return 'bg-yellow-100 text-yellow-700 border-yellow-300'
      case 'green': return 'bg-green-100 text-green-700 border-green-300'
    }
  }

  const getPriorityName = (priority: Priority) => {
    switch(priority) {
      case 'red': return 'Срочный'
      case 'yellow': return 'Средний'
      case 'green': return 'Обычный'
    }
  }

  const getLocationName = (locationId: string) => {
    const location = locations.find(l => l.id === locationId)
    return location ? `${location.city}, ${location.address}` : locationId
  }

  const handleAddPallet = async () => {
    if (!newPallet.name) {
      toast.error('Введите название паллета')
      return
    }

    await createPallet.mutateAsync(newPallet)
    setShowForm(false)
    setNewPallet({ name: '', destinationLocationId: '', priority: 'green', deadline: '' })
  }

  const handleAddItem = async (palletId: string) => {
    if (!newItem.productId) {
      toast.error('Выберите товар')
      return
    }

    const product = products.find(p => p.id === newItem.productId)
    if (!product) return

    await addItemToPallet.mutateAsync({
      palletId,
      item: {
        productId: product.id,
        productName: product.name,
        quantity: newItem.quantity,
        unit: product.unit,
        weight: product.weight * newItem.quantity
      }
    })

    setAddingItemTo(null)
    setNewItem({ productId: '', quantity: 1 })
  }

  const handlePrintPallet = async (pallet: WarehousePallet) => {
    await printPallet.mutateAsync(pallet.id)
  }

  const handleDeletePallet = async (palletId: string) => {
    if (window.confirm('Вы уверены, что хотите удалить этот паллет?')) {
      try {
        const { warehouseApi } = await import('@/api/requests')
        await warehouseApi.deletePallet(palletId)
        toast.success('Паллет удален')
        // Refresh the list
        window.location.reload()
      } catch (error) {
        toast.error('Ошибка при удалении паллета')
      }
    }
  }

  const filteredPallets = pallets.filter(pallet => {
    const matchesSearch = pallet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          pallet.number.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesPriority = priorityFilter === 'all' || pallet.priority === priorityFilter
    return matchesSearch && matchesPriority
  })

  if (isLoading) return <LoadingSpinner />

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Ошибка загрузки данных склада</p>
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
          <h1 className="text-2xl font-bold text-gray-800">Склад</h1>
          <p className="text-gray-600">Формирование паллет и управление складом</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-primary text-white px-5 py-2.5 rounded-xl hover:bg-primary-dark flex items-center"
          disabled={createPallet.isPending}
        >
          <Plus className="h-5 w-5 mr-2" />
          Создать паллет
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="text-2xl font-bold">{pallets.length}</div>
          <div className="text-sm text-gray-500">Всего паллет</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="text-2xl font-bold text-red-600">
            {pallets.filter(p => p.priority === 'red').length}
          </div>
          <div className="text-sm text-gray-500">Срочных</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="text-2xl font-bold text-yellow-600">
            {pallets.filter(p => p.priority === 'yellow').length}
          </div>
          <div className="text-sm text-gray-500">Средних</div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="text-2xl font-bold text-green-600">
            {pallets.filter(p => p.priority === 'green').length}
          </div>
          <div className="text-sm text-gray-500">Обычных</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Поиск по названию или номеру паллета..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-4 py-2.5 border border-gray-200 rounded-xl"
        >
          <option value="all">Все приоритеты</option>
          <option value="red">Срочные</option>
          <option value="yellow">Средние</option>
          <option value="green">Обычные</option>
        </select>
      </div>

      {/* Pallets List */}
      <div className="space-y-4">
        {filteredPallets.map((pallet) => {
          const isExpanded = expandedPallet === pallet.id
          
          return (
            <Card key={pallet.id}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <span className="text-lg font-bold text-primary">{pallet.number}</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getPriorityColor(pallet.priority)}`}>
                    {getPriorityName(pallet.priority)}
                  </span>
                  {pallet.deadline && (
                    <span className="text-xs text-gray-500">
                      До: {new Date(pallet.deadline).toLocaleDateString()}
                    </span>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">
                    {getLocationName(pallet.destinationLocationId)}
                  </span>
                  <button
                    onClick={() => handlePrintPallet(pallet)}
                    disabled={printPallet.isPending}
                    className="p-2 hover:bg-gray-100 rounded-lg disabled:opacity-50"
                    title="Печать паллетного листа"
                  >
                    <Printer className="h-5 w-5 text-gray-600" />
                  </button>
                  <button
                    onClick={() => setExpandedPallet(isExpanded ? null : pallet.id)}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                  >
                    {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                  </button>
                </div>
              </div>
              
              <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                <span className="font-medium">{pallet.name}</span>
                <span>·</span>
                <span>{pallet.totalWeight} кг</span>
                <span>·</span>
                <span>{pallet.totalVolume.toFixed(2)} м³</span>
                <span>·</span>
                <span>{pallet.items.length} позиций</span>
                <span>·</span>
                <span className={
                  pallet.status === 'loaded' ? 'text-green-600' : 
                  pallet.status === 'selected' ? 'text-yellow-600' : 'text-gray-500'
                }>
                  {pallet.status === 'pending' && 'На складе'}
                  {pallet.status === 'selected' && 'Выбран для рейса'}
                  {pallet.status === 'loaded' && 'Загружен'}
                  {pallet.status === 'delivered' && 'Доставлен'}
                </span>
              </div>
              
              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-medium">Состав паллета:</h4>
                    <button
                      onClick={() => setAddingItemTo(pallet.id)}
                      className="text-primary text-sm hover:text-primary-dark flex items-center"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Добавить товар
                    </button>
                  </div>
                  
                  {pallet.items.length > 0 ? (
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 text-left text-xs text-gray-500">
                          <th className="py-2">№</th>
                          <th className="py-2">Наименование</th>
                          <th className="py-2">Кол-во</th>
                          <th className="py-2">Ед.</th>
                          <th className="py-2">Вес</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pallet.items.map((item, idx) => (
                          <tr key={idx} className="border-b border-gray-50 text-sm">
                            <td className="py-2">{idx + 1}</td>
                            <td className="py-2">{item.productName}</td>
                            <td className="py-2">{item.quantity}</td>
                            <td className="py-2">{item.unit}</td>
                            <td className="py-2">{item.weight} кг</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="text-center py-8">
                      <Package className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500">Нет товаров в паллете</p>
                      <button
                        onClick={() => setAddingItemTo(pallet.id)}
                        className="mt-2 text-primary text-sm hover:text-primary-dark"
                      >
                        Добавить первый товар
                      </button>
                    </div>
                  )}
                  
                  {pallet.printedAt && (
                    <p className="text-xs text-gray-400 mt-3">
                      Напечатан: {new Date(pallet.printedAt).toLocaleString()}
                    </p>
                  )}
                  
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <button
                      onClick={() => handleDeletePallet(pallet.id)}
                      className="text-red-600 text-sm hover:text-red-700"
                    >
                      Удалить паллет
                    </button>
                  </div>
                </div>
              )}
            </Card>
          )
        })}
        
        {filteredPallets.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl">
            <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">
              {searchTerm || priorityFilter !== 'all' 
                ? 'Паллеты не найдены' 
                : 'Нет созданных паллет'}
            </p>
          </div>
        )}
      </div>

      {/* Create Pallet Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Новый паллет</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Название паллета *</label>
                <input
                  type="text"
                  placeholder="Например: Паллет с играми"
                  value={newPallet.name}
                  onChange={(e) => setNewPallet({...newPallet, name: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Пункт назначения</label>
                <select
                  value={newPallet.destinationLocationId}
                  onChange={(e) => setNewPallet({...newPallet, destinationLocationId: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                >
                  <option value="">Выберите пункт назначения</option>
                  {locations.map(loc => (
                    <option key={loc.id} value={loc.id}>
                      {loc.city} - {loc.address}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Приоритет</label>
                <select
                  value={newPallet.priority}
                  onChange={(e) => setNewPallet({...newPallet, priority: e.target.value as Priority})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                >
                  <option value="red">🔴 Срочный</option>
                  <option value="yellow">🟡 Средний</option>
                  <option value="green">🟢 Обычный</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Крайний срок отправки</label>
                <input
                  type="date"
                  value={newPallet.deadline}
                  onChange={(e) => setNewPallet({...newPallet, deadline: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                />
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button 
                onClick={handleAddPallet} 
                disabled={createPallet.isPending || !newPallet.name}
                className="flex-1 bg-primary text-white py-2.5 rounded-xl disabled:opacity-50"
              >
                {createPallet.isPending ? 'Создание...' : 'Создать'}
              </button>
              <button onClick={() => setShowForm(false)} className="flex-1 border border-gray-200 py-2.5 rounded-xl">
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Item Modal */}
      {addingItemTo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Добавить товар в паллет</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Товар *</label>
                <select
                  value={newItem.productId}
                  onChange={(e) => setNewItem({...newItem, productId: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                >
                  <option value="">Выберите товар</option>
                  {products.map(prod => (
                    <option key={prod.id} value={prod.id}>
                      {prod.name} ({prod.sku}) - {prod.weight} кг/ед.
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Количество *</label>
                <input
                  type="number"
                  min="1"
                  placeholder="Введите количество"
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({...newItem, quantity: Number(e.target.value)})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                />
                {newItem.productId && (
                  <p className="text-xs text-gray-500 mt-1">
                    Общий вес: {((products.find(p => p.id === newItem.productId)?.weight || 0) * newItem.quantity).toFixed(2)} кг
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button 
                onClick={() => handleAddItem(addingItemTo)} 
                disabled={addItemToPallet.isPending || !newItem.productId || newItem.quantity < 1}
                className="flex-1 bg-primary text-white py-2.5 rounded-xl disabled:opacity-50"
              >
                {addItemToPallet.isPending ? 'Добавление...' : 'Добавить'}
              </button>
              <button onClick={() => setAddingItemTo(null)} className="flex-1 border border-gray-200 py-2.5 rounded-xl">
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default WarehousePage
