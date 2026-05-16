// src/pages/admin/Products.tsx
import { useState } from 'react'
import { Plus, Edit, Trash2, Search, Package } from 'lucide-react'
import Card from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useProducts, useCreateProduct, useUpdateProduct, useDeleteProduct } from '@/hooks/api/useProducts'
import { Product } from '@/types'
import toast from 'react-hot-toast'

const AdminProducts = () => {
  const { data: products = [], isLoading, error } = useProducts()
  const createProduct = useCreateProduct()
  const updateProduct = useUpdateProduct()
  const deleteProduct = useDeleteProduct()

  const [showForm, setShowForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    sku: '',
    unit: 'шт',
    weight: 0,
    dimensions: { length: 0, width: 0, height: 0 },
    category: ''
  })

  const handleSubmit = async () => {
    if (!newProduct.name || !newProduct.sku) {
      toast.error('Заполните обязательные поля')
      return
    }

    if (editingId) {
      await updateProduct.mutateAsync({ id: editingId, data: newProduct })
    } else {
      await createProduct.mutateAsync(newProduct)
    }
    
    resetForm()
  }

  const handleEditProduct = (product: Product) => {
    setEditingId(product.id)
    setNewProduct(product)
    setShowForm(true)
  }

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('Вы уверены, что хотите удалить этот товар?')) {
      await deleteProduct.mutateAsync(id)
    }
  }

  const resetForm = () => {
    setShowForm(false)
    setEditingId(null)
    setNewProduct({
      name: '',
      sku: '',
      unit: 'шт',
      weight: 0,
      dimensions: { length: 0, width: 0, height: 0 },
      category: ''
    })
  }

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (isLoading) return <LoadingSpinner />
  
  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Ошибка загрузки товаров</p>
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
          <h1 className="text-2xl font-bold text-gray-800">Номенклатура товаров</h1>
          <p className="text-gray-600">Справочник отгружаемой продукции</p>
        </div>
        <button
          onClick={() => {
            setEditingId(null)
            resetForm()
            setShowForm(true)
          }}
          className="bg-primary text-white px-5 py-2.5 rounded-xl hover:bg-primary-dark flex items-center"
          disabled={createProduct.isPending}
        >
          <Plus className="h-5 w-5 mr-2" />
          Добавить товар
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <input
          type="text"
          placeholder="Поиск по названию или артикулу..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingId ? 'Редактировать товар' : 'Новый товар'}
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Название *</label>
                <input
                  type="text"
                  placeholder="Наименование товара"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Артикул (SKU) *</label>
                <input
                  type="text"
                  placeholder="SKU-001"
                  value={newProduct.sku}
                  onChange={(e) => setNewProduct({...newProduct, sku: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-2">Ед. измерения</label>
                  <select
                    value={newProduct.unit}
                    onChange={(e) => setNewProduct({...newProduct, unit: e.target.value})}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                  >
                    <option value="шт">шт</option>
                    <option value="кг">кг</option>
                    <option value="коробка">коробка</option>
                    <option value="упаковка">упаковка</option>
                    <option value="пачка">пачка</option>
                    <option value="набор">набор</option>
                    <option value="рулон">рулон</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Категория</label>
                  <input
                    type="text"
                    placeholder="Например: Игры"
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Вес единицы (кг)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newProduct.weight}
                  onChange={(e) => setNewProduct({...newProduct, weight: Number(e.target.value)})}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Размеры (см)</label>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    placeholder="Длина"
                    value={newProduct.dimensions?.length}
                    onChange={(e) => setNewProduct({
                      ...newProduct,
                      dimensions: { ...newProduct.dimensions!, length: Number(e.target.value) }
                    })}
                    className="px-3 py-2 border border-gray-200 rounded-xl text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Ширина"
                    value={newProduct.dimensions?.width}
                    onChange={(e) => setNewProduct({
                      ...newProduct,
                      dimensions: { ...newProduct.dimensions!, width: Number(e.target.value) }
                    })}
                    className="px-3 py-2 border border-gray-200 rounded-xl text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Высота"
                    value={newProduct.dimensions?.height}
                    onChange={(e) => setNewProduct({
                      ...newProduct,
                      dimensions: { ...newProduct.dimensions!, height: Number(e.target.value) }
                    })}
                    className="px-3 py-2 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={handleSubmit}
                disabled={createProduct.isPending || updateProduct.isPending}
                className="flex-1 bg-primary text-white py-2.5 rounded-xl disabled:opacity-50"
              >
                {(createProduct.isPending || updateProduct.isPending) ? 'Сохранение...' : (editingId ? 'Сохранить' : 'Добавить')}
              </button>
              <button onClick={resetForm} className="flex-1 border border-gray-200 py-2.5 rounded-xl">
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Products Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4">Артикул</th>
                <th className="text-left py-3 px-4">Название</th>
                <th className="text-left py-3 px-4">Ед. изм.</th>
                <th className="text-left py-3 px-4">Вес ед.</th>
                <th className="text-left py-3 px-4">Категория</th>
                <th className="text-right py-3 px-4">Действия</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <span className="font-mono text-sm text-gray-600">{product.sku}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-medium">{product.name}</span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{product.unit}</td>
                  <td className="py-3 px-4 text-sm">{product.weight} кг</td>
                  <td className="py-3 px-4">
                    {product.category && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                        {product.category}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleEditProduct(product)}
                      className="p-2 hover:bg-gray-100 rounded-lg mr-1"
                    >
                      <Edit className="h-4 w-4 text-gray-600" />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(product.id)}
                      disabled={deleteProduct.isPending}
                      className="p-2 hover:bg-red-100 rounded-lg disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredProducts.length === 0 && (
            <div className="text-center py-8">
              <Package className="h-12 w-12 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500">Товары не найдены</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

export default AdminProducts
