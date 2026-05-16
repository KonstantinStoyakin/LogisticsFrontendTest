// src/pages/driver/Profile.tsx
import { useAuthStore } from '@/store/authStore'
import { ArrowLeft, Truck, Package, Calendar, Award } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const DriverProfile = () => {
  const { user } = useAuthStore()
  const navigate = useNavigate()

  const stats = {
    totalTrips: 45,
    onTimeRate: 98,
    totalDistance: 12450,
    rating: 4.8
  }

  return (
    <div className="space-y-6">
      <button 
        onClick={() => navigate('/driver/dashboard')}
        className="flex items-center text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-5 w-5 mr-2" />
        Назад
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-primary to-primary-dark px-6 py-8 text-white">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur">
              <span className="text-4xl">👤</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold">{user?.fullName || 'Иванов Иван Иванович'}</h1>
              <p className="text-primary-100">Водитель</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <Truck className="h-6 w-6 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-800">{stats.totalTrips}</div>
              <div className="text-sm text-gray-500">Рейсов</div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <Award className="h-6 w-6 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-800">{stats.onTimeRate}%</div>
              <div className="text-sm text-gray-500">Точно в срок</div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <Package className="h-6 w-6 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-800">{stats.totalDistance.toLocaleString()}</div>
              <div className="text-sm text-gray-500">Км</div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <Calendar className="h-6 w-6 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-800">2 года</div>
              <div className="text-sm text-gray-500">Стаж</div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h3 className="font-semibold text-gray-800 mb-3">Контактная информация</h3>
            <div className="space-y-2 text-sm">
              <p className="text-gray-600">📞 +7 (999) 123-45-67</p>
              <p className="text-gray-600">✉️ ivan.ivanov@logitrack.ru</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DriverProfile