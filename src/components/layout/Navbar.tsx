// src/components/layout/Navbar.tsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useOfflineStore } from '@/store/offlineStore'
import { Truck, Menu, X, LogOut, User, MapPin, Wifi, WifiOff, Map, Package, Box, DollarSign } from 'lucide-react'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const { user, logout } = useAuthStore()
  const { isOnline, mutations } = useOfflineStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const getNavLinks = () => {
    if (user?.role === 'admin') {
      return [
        { to: '/admin/monitoring', label: 'Мониторинг', icon: Map },
        { to: '/admin/trips', label: 'Рейсы', icon: Truck },
        { to: '/admin/vehicles', label: 'Транспорт', icon: Truck },
        { to: '/admin/locations', label: 'Локации', icon: MapPin },
        { to: '/admin/products', label: 'Товары', icon: Box },
        { to: '/admin/prices', label: 'Цены', icon: DollarSign },
        { to: '/warehouse', label: 'Склад', icon: Package },
      ]
    }
    if (user?.role === 'warehouse') {
      return [
        { to: '/warehouse', label: 'Склад', icon: Package },
        { to: '/admin/products', label: 'Товары', icon: Box },
      ]
    }
    return []
  }

  const navLinks = getNavLinks()

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-20">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <Truck className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl text-gray-800">Логистика</span>
          </Link>

          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-primary hover:bg-gray-50 transition-colors flex items-center"
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {link.label}
                </Link>
              )
            })}
          </div>

          <div className="flex items-center space-x-3">
            {!isOnline ? (
              <div className="flex items-center text-yellow-600 bg-yellow-50 px-2 py-1 rounded-lg">
                <WifiOff className="h-4 w-4" />
                <span className="text-xs ml-1 hidden sm:inline">Офлайн</span>
              </div>
            ) : mutations.length > 0 ? (
              <div className="flex items-center text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">
                <Wifi className="h-4 w-4" />
                <span className="text-xs ml-1">{mutations.length}</span>
              </div>
            ) : null}

            <div className="relative">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-white" />
                </div>
                <div className="hidden md:block text-left">
                  <div className="text-sm font-medium text-gray-700">
                    {user?.fullName?.split(' ')[0] || 'Пользователь'}
                  </div>
                  <div className="text-xs text-gray-400 capitalize">{user?.role}</div>
                </div>
              </button>

              {isOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 z-20 overflow-hidden">
                    <button
                      onClick={handleLogout}
                      className="w-full px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50 flex items-center"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Выйти
                    </button>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {isOpen && (
          <div className="md:hidden py-3 border-t border-gray-100">
            {navLinks.map((link) => {
              const Icon = link.icon
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center px-4 py-3 text-base font-medium text-gray-700 hover:text-primary hover:bg-gray-50 rounded-lg"
                  onClick={() => setIsOpen(false)}
                >
                  <Icon className="h-5 w-5 mr-3" />
                  {link.label}
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar